
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import config from './screen.json';

type Entry = {
  id: string;
  [key: string]: any;
};

type UIComponent = {
  type: string;
  id?: string;
  value?: string;
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  action?: string;
  target?: string;
  message?: string;
  inputId?: string;
  stateKey?: string;
  dataSource?: string;
  titleField?: string;
  subtitleField?: string;
  statusField?: string;
  onAllComplete?: string;
  showToggle?: boolean;
  showDelete?: boolean;
  variant?: string;
  style?: any;
  labelStyle?: any;
  children?: UIComponent[];
};

type Screen = {
  title: string;
  backgroundColor?: string;
  components: UIComponent[];
};

type AppConfig = {
  initialScreen: string;
  screens: Record<string, Screen>;
  data?: Record<string, Entry[]>;
};

const appConfig = config as unknown as AppConfig;

export default function App() {
  const [currentScreen, setCurrentScreen] = useState(appConfig.initialScreen);
  const [previousScreens, setPreviousScreens] = useState<string[]>([]);
  const [inputValues, setInputValues] = useState<Record<string, string>>({});
  const [appState, setAppState] = useState<Record<string, any>>({});
  const [data, setData] = useState<Record<string, Entry[]>>(
    appConfig.data || {}
  );

  const activeScreen = appConfig.screens[currentScreen];

  const navigateTo = (target: string) => {
    if (!appConfig.screens[target]) {
      Alert.alert('Navigation Error', 'Screen not found.');
      return;
    }

    setPreviousScreens(previous => [...previous, currentScreen]);
    setCurrentScreen(target);
  };

  const goBack = () => {
    if (previousScreens.length === 0) return;

    const previous = previousScreens[previousScreens.length - 1];
    setPreviousScreens(items => items.slice(0, -1));
    setCurrentScreen(previous);
  };

  const handleAction = (item: UIComponent) => {
    const inputId = item.inputId || '';
    const value = (inputValues[inputId] || '').trim();
    const listName = item.dataSource || 'items';

    switch (item.action) {
      case 'navigate':
        if (item.target) navigateTo(item.target);
        break;

      case 'back':
        goBack();
        break;

      case 'alert':
        Alert.alert(item.label || 'Message', item.message || 'Button pressed.');
        break;

      case 'saveInput':
        if (!value) {
          Alert.alert('Required', 'Please enter your name.');
          return;
        }

        setAppState(previous => ({
          ...previous,
          [item.stateKey || inputId]: value,
        }));

        setInputValues(previous => ({
          ...previous,
          [inputId]: '',
        }));

        if (item.target) navigateTo(item.target);
        break;

      case 'addItem': {
        if (!value) {
          Alert.alert('Required', 'Please enter a value.');
          return;
        }

        setData(previous => ({
          ...previous,
          [listName]: [
            ...(previous[listName] || []),
            {
              id: Date.now().toString(),
              [item.titleField || 'title']: value,
              completed: false,
            },
          ],
        }));

        setInputValues(previous => ({
          ...previous,
          [inputId]: '',
        }));
        break;
      }

      case 'clearList':
        setData(previous => ({
          ...previous,
          [listName]: [],
        }));
        if (item.target) navigateTo(item.target);
        break;

      default:
        Alert.alert('Action', 'This action is not supported.');
    }
  };

  const toggleItem = (item: UIComponent, entry: Entry) => {
    const listName = item.dataSource || 'items';
    const statusField = item.statusField || 'completed';

    const updated = (data[listName] || []).map(current =>
      current.id === entry.id
        ? { ...current, [statusField]: !current[statusField] }
        : current
    );

    setData(previous => ({
      ...previous,
      [listName]: updated,
    }));

    if (
      item.onAllComplete &&
      updated.length > 0 &&
      updated.every(current => Boolean(current[statusField]))
    ) {
      navigateTo(item.onAllComplete);
    }
  };

  const deleteItem = (item: UIComponent, entry: Entry) => {
    const listName = item.dataSource || 'items';

    setData(previous => ({
      ...previous,
      [listName]: (previous[listName] || []).filter(
        current => current.id !== entry.id
      ),
    }));
  };

  const formatText = (value: string) =>
    value.replace(/\{\{(.*?)\}\}/g, (_, key) =>
      String(appState[key.trim()] ?? '')
    );

  const renderComponent = (
    item: UIComponent,
    index: number,
    path = ''
  ): React.ReactNode => {
    const key = `${path}-${item.id || index}`;

    switch (item.type) {
      case 'text':
        return (
          <Text key={key} style={item.style}>
            {formatText(item.value || '')}
          </Text>
        );

      case 'date': {
        const now = new Date();

        const dayText = now.toLocaleDateString('en-IN', {
          weekday: 'long',
        });

        const dateText = now.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });

        return (
          <View key={key} style={item.style}>
            <Text style={styles.dateDay}>{dayText}</Text>
            <Text style={styles.dateText}>{dateText}</Text>
          </View>
        );
      }

      case 'input': {
        const inputKey = item.id || key;

        return (
          <TextInput
            key={key}
            style={[styles.input, item.style]}
            placeholder={item.placeholder || item.label}
            value={inputValues[inputKey] || ''}
            onChangeText={value =>
              setInputValues(previous => ({
                ...previous,
                [inputKey]: value,
              }))
            }
          />
        );
      }

      case 'button':
        return (
          <Pressable
            key={key}
            style={[styles.button, item.style]}
            onPress={() => handleAction(item)}
          >
            <Text style={[styles.buttonText, item.labelStyle]}>
              {item.label || 'Continue'}
            </Text>
          </Pressable>
        );

      case 'list': {
        const listName = item.dataSource || 'items';
        const entries = data[listName] || [];
        const titleField = item.titleField || 'title';
        const statusField = item.statusField || 'completed';

        return (
          <View key={key} style={[styles.list, item.style]}>
            {entries.length === 0 ? (
              <Text style={styles.emptyText}>
                {item.emptyMessage || 'No items yet.'}
              </Text>
            ) : (
              entries.map(entry => (
                <View key={entry.id} style={styles.listItem}>
                  <View style={styles.listItemContent}>
                    {item.showToggle && (
                      <Pressable
                        onPress={() => toggleItem(item, entry)}
                        style={styles.checkButton}
                      >
                        <Text style={styles.checkText}>
                          {entry[statusField] ? '✓' : '○'}
                        </Text>
                      </Pressable>
                    )}

                    <View style={styles.listItemDetails}>
                      <Text
                        style={[
                          styles.listItemText,
                          entry[statusField] && styles.completedText,
                        ]}
                      >
                        {String(entry[titleField] ?? '')}
                      </Text>

                      {item.subtitleField && (
                        <Text style={styles.subtitle}>
                          {String(entry[item.subtitleField] ?? '')}
                        </Text>
                      )}
                    </View>
                  </View>

                  {item.showDelete && (
                    <Pressable onPress={() => deleteItem(item, entry)}>
                      <Text style={styles.deleteText}>Delete</Text>
                    </Pressable>
                  )}
                </View>
              ))
            )}
          </View>
        );
      }

      case 'progress': {
        const entries = data[item.dataSource || 'items'] || [];
        const statusField = item.statusField || 'completed';

        const completed = entries.filter(entry =>
          Boolean(entry[statusField])
        ).length;

        const percentage = entries.length
          ? Math.round((completed / entries.length) * 100)
          : 0;

        if (item.variant === 'circle') {
          const totalDots = 12;
          const activeDots = Math.round((percentage / 100) * totalDots);

          return (
            <View key={key} style={[styles.progressCircle, item.style]}>
              {Array.from({ length: totalDots }, (_, dotIndex) => {
                const angle = (dotIndex * 30 - 90) * (Math.PI / 180);

                return (
                  <View
                    key={dotIndex}
                    style={[
                      styles.progressDot,
                      {
                        left: 56 + 46 * Math.cos(angle) - 3.5,
                        top: 56 + 46 * Math.sin(angle) - 3.5,
                        backgroundColor:
                          dotIndex < activeDots ? '#16A34A' : '#D1D5DB',
                      },
                    ]}
                  />
                );
              })}

              <Text style={styles.progressCirclePercentage}>
                {percentage}%
              </Text>

              <Text style={styles.progressCircleLabel}>Progress</Text>
            </View>
          );
        }

        return (
          <View key={key} style={[styles.progressCard, item.style]}>
            <View style={styles.progressHeader}>
              <Text style={styles.progressTitle}>
                {item.label || 'Your Progress'}
              </Text>

              <Text style={styles.progressPercentage}>
                {percentage}%
              </Text>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${percentage}%` },
                ]}
              />
            </View>

            <Text style={styles.progressSubtitle}>
              {completed} of {entries.length} tasks completed
            </Text>
          </View>
        );
      }

      case 'container':
      case 'row':
      case 'column':
        return (
          <View
            key={key}
            style={[
              item.type === 'row' ? styles.row : styles.column,
              item.style,
            ]}
          >
            {item.children?.map((child, childIndex) =>
              renderComponent(child, childIndex, key)
            )}
          </View>
        );

      default:
        return null;
    }
  };

  if (!activeScreen) {
    return (
      <View style={styles.container}>
        <Text>Screen not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { backgroundColor: activeScreen.backgroundColor || '#FFFFFF' },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <StatusBar style="auto" />

      <Text style={styles.screenTitle}>{activeScreen.title}</Text>

      {activeScreen.components.map((item, index) =>
        renderComponent(item, index)
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: 'center',
    padding: 22,
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 20,
    marginBottom: 15,
  },
  input: {
    width: '100%',
    minHeight: 50,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    marginVertical: 8,
  },
  button: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },
  dateDay: {
    color: '#1E293B',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  dateText: {
    color: '#64748B',
    fontSize: 12,
  },
  list: {
    width: '100%',
    marginTop: 10,
  },
  listItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  listItemContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkButton: {
    paddingRight: 12,
  },
  checkText: {
    color: '#16A34A',
    fontSize: 22,
  },
  listItemDetails: {
    flex: 1,
  },
  listItemText: {
    color: '#1E293B',
    fontSize: 15,
    fontWeight: '600',
  },
  completedText: {
    textDecorationLine: 'line-through',
    color: '#94A3B8',
  },
  subtitle: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },
  deleteText: {
    color: '#DC2626',
    fontWeight: '600',
    paddingLeft: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748B',
    padding: 18,
  },
  progressCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginTop: 18,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: {
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '600',
  },
  progressPercentage: {
    fontSize: 22,
    color: '#16A34A',
    fontWeight: 'bold',
  },
  progressTrack: {
    height: 9,
    borderRadius: 10,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: 9,
    backgroundColor: '#16A34A',
    borderRadius: 10,
  },
  progressSubtitle: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 9,
  },
  progressCircle: {
    width: 112,
    height: 112,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  progressDot: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  progressCirclePercentage: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#16A34A',
  },
  progressCircleLabel: {
    fontSize: 11,
    color: '#64748B',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    flexDirection: 'column',
  },
});

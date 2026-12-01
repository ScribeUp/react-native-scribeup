import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Button,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Linking from 'expo-linking';
import ScribeUp, {
  ScribeUpWidget,
  type ExitError,
  type JsonObject,
  type ScribeupWidgetViewRef,
} from '@scribeup/react-native-scribeup';

const UNIVERSAL_HOST = 'scribeup.io';
const UNIVERSAL_PATH_PREFIX = 'example_expo'; // matches https://scribeup.io/example_expo/...

export default function App() {
  const [url, setUrl] = useState('');
  const [productName, setProductName] = useState('');
  const [showScribeup, setShowScribeup] = useState(false);
  const [showWidget, setShowWidget] = useState(false);
  const widgetRef = useRef<ScribeupWidgetViewRef>(null);

  // --- minimal universal link handler additions ---
  const openFromLink = useCallback((incomingUrl: string) => {
    try {
      const parsed = Linking.parse(incomingUrl);
      if (parsed?.hostname === UNIVERSAL_HOST && parsed?.path?.startsWith(UNIVERSAL_PATH_PREFIX)) {
        const qUrl = parsed.queryParams?.url as string | undefined;
        const qProductName = parsed.queryParams?.productName as string | undefined;

        if (qUrl) setUrl(qUrl);
        if (qProductName) setProductName(qProductName);

        setShowScribeup(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    // cold start
    Linking.getInitialURL().then((initial) => {
      if (initial) openFromLink(initial);
    });
    // foreground events
    const sub = Linking.addEventListener('url', ({ url }) => openFromLink(url));
    return () => sub.remove();
  }, [openFromLink]);
  // --- end additions ---

  const onExitHandler = (error: ExitError | null, data: JsonObject | null) => {
    console.log('onExitHandler', error, data);
    setShowScribeup(false);
  };

  const onEventHandler = (data: JsonObject) => {
    console.log('onEventHandler', data);
  };

  const handleOpenScribeup = () => {
    setShowScribeup(true);
  };

  const handleToggleWidget = () => {
    setShowWidget(!showWidget);
  };

  const handleReloadWidget = () => {
    widgetRef.current?.reload();
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.container}>
            <Text style={styles.title}>ScribeUp Demo</Text>
            <Text style={styles.description}>
              This is an EXPO example of integration with ScribeUp SDK. Enter the
              values and press the button to open the subscription interface.
            </Text>

            <Text style={styles.label}>ScribeUp URL:</Text>
            <TextInput
              style={styles.input}
              value={url}
              onChangeText={setUrl}
              placeholder="Enter ScribeUp URL"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={styles.label}>Product Name:</Text>
            <TextInput
              style={styles.input}
              value={productName}
              onChangeText={setProductName}
              placeholder="Enter product name"
            />

            <Button
              title="Open ScribeUp (Full Screen)"
              onPress={handleOpenScribeup}
            />

            <View style={styles.separator} />

            <Text style={styles.sectionTitle}>Widget Demo</Text>
            <Text style={styles.description}>
              The widget is a flexible view that can be embedded anywhere in
              your app.
            </Text>

            <Button
              title={showWidget ? 'Hide Widget' : 'Show Widget'}
              onPress={handleToggleWidget}
            />

            {showWidget && (
              <View style={styles.widgetSection}>
                <View style={styles.widgetControls}>
                  <Button title="Reload" onPress={handleReloadWidget} />
                </View>

                <ScribeUpWidget
                  ref={widgetRef}
                  url={url}
                  style={styles.widget}
                />
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {showScribeup && (
        <ScribeUp
          url={url}
          productName={productName}
          onExit={onExitHandler}
          onEvent={onEventHandler}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    width: '100%',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    padding: 20,
    width: '100%',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    alignSelf: 'center',
  },
  description: {
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  label: {
    alignSelf: 'flex-start',
    fontWeight: '600',
    marginBottom: 8,
    width: '100%',
  },
  input: {
    width: '100%',
    height: 44,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  separator: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    alignSelf: 'center',
  },
  widgetSection: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
  },
  widgetControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 15,
  },
  widget: {
    height: 300,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },
});

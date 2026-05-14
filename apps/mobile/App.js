import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { StatusBar } from 'expo-status-bar';
import { io } from 'socket.io-client';
import { api, SOCKET_URL } from './src/api';
import { useAppStore } from './src/store';

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  pickupAddress: '',
  pickupPlaceId: '',
  pickupLat: undefined,
  pickupLng: undefined,
  destinationAddress: '',
  destinationPlaceId: '',
  destinationLat: undefined,
  destinationLng: undefined
};

const statusText = {
  WARTET_AUF_BESTAETIGUNG: 'Wartet auf Bestätigung',
  ANGENOMMEN: 'Angenommen',
  FAHRER_UNTERWEGS: 'Fahrer unterwegs',
  ANGEKOMMEN: 'Ankunft',
  FAHRT_GESTARTET: 'Fahrt gestartet',
  FAHRT_BEENDET: 'Fahrt abgeschlossen',
  ABGELEHNT: 'Abgelehnt',
  STORNIERT: 'Storniert'
};

export default function App() {
  const { token, user, activeRide, incomingRides, driverLocation, restoreAuth, mergeRide, setDriverLocation } =
    useAppStore();
  const socketRef = useRef(null);

  useEffect(() => {
    restoreAuth();
  }, [restoreAuth]);

  useEffect(() => {
    if (!token) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      return;
    }

    const socket = io(SOCKET_URL, { auth: { token } });
    socketRef.current = socket;
    socket.on('ride:created', (ride) => {
      if (user?.role === 'DRIVER') {
        useAppStore.setState((state) => ({ incomingRides: [ride, ...state.incomingRides] }));
      }
    });
    socket.on('ride:updated', mergeRide);
    socket.on('driver:location', setDriverLocation);

    if (activeRide?.id) {
      socket.emit('ride:join', activeRide.id);
    }

    return () => socket.disconnect();
  }, [token, user?.role, activeRide?.id, mergeRide, setDriverLocation]);

  const sendDriverLocation = (payload) => {
    socketRef.current?.emit('driver:location', payload);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.logo}>MrDrive Landau</Text>
        <Text style={styles.subtitle}>Taxi bestellen. Fahrer live verfolgen.</Text>
      </View>
      {user?.role === 'DRIVER' ? (
        <DriverHome sendDriverLocation={sendDriverLocation} />
      ) : (
        <CustomerHome driverLocation={driverLocation} />
      )}
      <AuthBar />
    </SafeAreaView>
  );
}

function AuthBar() {
  const { token, user, logout } = useAppStore();
  const [showLogin, setShowLogin] = useState(false);

  if (!token) {
    return (
      <View style={styles.authBar}>
        {showLogin ? <LoginForm onClose={() => setShowLogin(false)} /> : null}
        <Button title="Fahrer/Admin Login" onPress={() => setShowLogin((value) => !value)} secondary />
      </View>
    );
  }

  return (
    <View style={styles.authBar}>
      <Text style={styles.authText}>
        Angemeldet als {user.firstName} {user.lastName} ({user.role})
      </Text>
      <Button title="Abmelden" onPress={logout} secondary />
    </View>
  );
}

function LoginForm({ onClose }) {
  const [email, setEmail] = useState('fahrer@mrdrive-landau.de');
  const [password, setPassword] = useState('Fahrer123!');
  const { setAuth, setError, setLoading, loading } = useAppStore();

  const submit = async () => {
    try {
      setLoading(true);
      const { token, user } = await api.login(email, password);
      await setAuth(token, user);
      onClose();
    } catch (error) {
      setError(error.message);
      Alert.alert('Login fehlgeschlagen', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.card}>
      <Input label="E-Mail" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <Input label="Passwort" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title={loading ? 'Bitte warten...' : 'Einloggen'} onPress={submit} />
    </View>
  );
}

function CustomerHome({ driverLocation }) {
  const { activeRide, setActiveRide, token, setLoading, loading } = useAppStore();
  const [form, setForm] = useState(initialForm);
  const [pickupPredictions, setPickupPredictions] = useState([]);
  const [destinationPredictions, setDestinationPredictions] = useState([]);

  const routeCoordinates = useMemo(() => {
    const points = [];
    if (activeRide?.pickup?.lat && activeRide?.pickup?.lng) {
      points.push({ latitude: activeRide.pickup.lat, longitude: activeRide.pickup.lng });
    }
    if (activeRide?.destination?.lat && activeRide?.destination?.lng) {
      points.push({ latitude: activeRide.destination.lat, longitude: activeRide.destination.lng });
    }
    return points;
  }, [activeRide]);

  const updateForm = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const searchAddress = async (input, setter) => {
    updateForm(input.key, input.value);
    if (input.value.length < 3) {
      setter([]);
      return;
    }
    try {
      const { predictions } = await api.autocomplete(input.value);
      setter(predictions);
    } catch {
      setter([]);
    }
  };

  const selectPlace = async (prediction, prefix, setter) => {
    const { place } = await api.place(prediction.placeId);
    setForm((current) => ({
      ...current,
      [`${prefix}Address`]: place.address || prediction.description,
      [`${prefix}PlaceId`]: prediction.placeId,
      [`${prefix}Lat`]: place.lat,
      [`${prefix}Lng`]: place.lng
    }));
    setter([]);
  };

  const submitRide = async () => {
    try {
      setLoading(true);
      let enriched = { ...form };
      if (form.pickupAddress && form.destinationAddress) {
        const distance = await api.distance(form.pickupAddress, form.destinationAddress).catch(() => null);
        enriched = {
          ...enriched,
          distanceMeters: distance?.distanceMeters || undefined,
          durationSeconds: distance?.durationSeconds || undefined
        };
      }
      const { ride } = await api.createRide(enriched, token);
      setActiveRide(ride);
      Alert.alert('Taxi bestellt', 'Deine Anfrage wurde an verfügbare Fahrer gesendet.');
    } catch (error) {
      Alert.alert('Fehler', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Taxi bestellen</Text>
        <View style={styles.card}>
          <View style={styles.row}>
            <Input label="Vorname" value={form.firstName} onChangeText={(value) => updateForm('firstName', value)} />
            <Input label="Nachname" value={form.lastName} onChangeText={(value) => updateForm('lastName', value)} />
          </View>
          <Input label="E-Mail" value={form.email} onChangeText={(value) => updateForm('email', value)} autoCapitalize="none" />
          <Input label="Telefonnummer" value={form.phone} onChangeText={(value) => updateForm('phone', value)} keyboardType="phone-pad" />
          <Input
            label="Abholadresse"
            value={form.pickupAddress}
            onChangeText={(value) => searchAddress({ key: 'pickupAddress', value }, setPickupPredictions)}
          />
          <PredictionList
            data={pickupPredictions}
            onSelect={(prediction) => selectPlace(prediction, 'pickup', setPickupPredictions)}
          />
          <Input
            label="Zieladresse"
            value={form.destinationAddress}
            onChangeText={(value) =>
              searchAddress({ key: 'destinationAddress', value }, setDestinationPredictions)
            }
          />
          <PredictionList
            data={destinationPredictions}
            onSelect={(prediction) => selectPlace(prediction, 'destination', setDestinationPredictions)}
          />
          <Button title={loading ? 'Taxi wird bestellt...' : 'Taxi bestellen'} onPress={submitRide} />
        </View>

        {activeRide ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Aktuelle Fahrt</Text>
            <Text style={styles.status}>{statusText[activeRide.status] || activeRide.status}</Text>
            <Text style={styles.muted}>Von: {activeRide.pickup.address}</Text>
            <Text style={styles.muted}>Nach: {activeRide.destination.address}</Text>
            <RideMap ride={activeRide} driverLocation={driverLocation} routeCoordinates={routeCoordinates} />
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function DriverHome({ sendDriverLocation }) {
  const { token, incomingRides, setIncomingRides, activeRide, setActiveRide, loading, setLoading } = useAppStore();
  const [locationSubscription, setLocationSubscription] = useState(null);

  useEffect(() => {
    if (!token) {
      return;
    }
    api.incomingRides(token).then(({ rides }) => setIncomingRides(rides)).catch(() => setIncomingRides([]));
  }, [token, setIncomingRides]);

  useEffect(() => {
    return () => {
      locationSubscription?.remove();
    };
  }, [locationSubscription]);

  const updateStatus = async (ride, status) => {
    try {
      setLoading(true);
      const { ride: updated } = await api.updateRideStatus(ride.id, status, token);
      setActiveRide(updated);
      setIncomingRides(incomingRides.filter((item) => item.id !== ride.id));
      if (status === 'ANGENOMMEN') {
        startLocationSharing(updated.id);
      }
    } catch (error) {
      Alert.alert('Fehler', error.message);
    } finally {
      setLoading(false);
    }
  };

  const startLocationSharing = async (rideId) => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      Alert.alert('Standortfreigabe fehlt', 'Bitte Standortfreigabe aktivieren.');
      return;
    }

    const subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 4000,
        distanceInterval: 10
      },
      (location) => {
        sendDriverLocation({
          rideId,
          lat: location.coords.latitude,
          lng: location.coords.longitude,
          heading: location.coords.heading || undefined,
          speed: location.coords.speed || undefined
        });
      }
    );
    setLocationSubscription(subscription);
  };

  return (
    <ScrollView style={styles.content}>
      <Text style={styles.sectionTitle}>Fahrerbereich</Text>
      {activeRide ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Aktive Fahrt</Text>
          <Text style={styles.status}>{statusText[activeRide.status]}</Text>
          <Text style={styles.muted}>{activeRide.pickup.address}</Text>
          <Text style={styles.muted}>{activeRide.destination.address}</Text>
          <View style={styles.buttonRow}>
            <Button title="Fahrer unterwegs" onPress={() => updateStatus(activeRide, 'FAHRER_UNTERWEGS')} secondary />
            <Button title="Ankunft" onPress={() => updateStatus(activeRide, 'ANGEKOMMEN')} secondary />
          </View>
          <View style={styles.buttonRow}>
            <Button title="Fahrt starten" onPress={() => updateStatus(activeRide, 'FAHRT_GESTARTET')} />
            <Button title="Fahrt beenden" onPress={() => updateStatus(activeRide, 'FAHRT_BEENDET')} />
          </View>
          <RideMap ride={activeRide} />
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Neue Anfragen</Text>
      {incomingRides.length === 0 ? <Text style={styles.muted}>Keine offenen Taxi-Anfragen.</Text> : null}
      {incomingRides.map((ride) => (
        <View key={ride.id} style={styles.card}>
          <Text style={styles.status}>
            {ride.firstName} {ride.lastName}
          </Text>
          <Text style={styles.muted}>Abholung: {ride.pickup.address}</Text>
          <Text style={styles.muted}>Ziel: {ride.destination.address}</Text>
          <View style={styles.buttonRow}>
            <Button title={loading ? 'Bitte warten...' : 'Fahrt annehmen'} onPress={() => updateStatus(ride, 'ANGENOMMEN')} />
            <Button title="Ablehnen" onPress={() => updateStatus(ride, 'ABGELEHNT')} danger />
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function RideMap({ ride, driverLocation, routeCoordinates = [] }) {
  const pickup = ride?.pickup?.lat
    ? { latitude: ride.pickup.lat, longitude: ride.pickup.lng }
    : { latitude: 49.1989, longitude: 8.1186 };
  const destination = ride?.destination?.lat
    ? { latitude: ride.destination.lat, longitude: ride.destination.lng }
    : null;
  const driver = driverLocation
    ? { latitude: driverLocation.lat, longitude: driverLocation.lng }
    : ride?.driver?.currentLat
      ? { latitude: ride.driver.currentLat, longitude: ride.driver.currentLng }
      : null;

  return (
    <MapView
      style={styles.map}
      initialRegion={{
        ...pickup,
        latitudeDelta: 0.08,
        longitudeDelta: 0.08
      }}
    >
      <Marker coordinate={pickup} title="Abholung" pinColor="#2563eb" />
      {destination ? <Marker coordinate={destination} title="Ziel" pinColor="#111827" /> : null}
      {driver ? <Marker coordinate={driver} title="Fahrer" pinColor="#f59e0b" /> : null}
      {routeCoordinates.length > 1 ? <Polyline coordinates={routeCoordinates} strokeColor="#2563eb" strokeWidth={4} /> : null}
    </MapView>
  );
}

function PredictionList({ data, onSelect }) {
  if (!data.length) {
    return null;
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.placeId}
      keyboardShouldPersistTaps="handled"
      renderItem={({ item }) => (
        <Pressable style={styles.prediction} onPress={() => onSelect(item)}>
          <Text style={styles.predictionTitle}>{item.mainText || item.description}</Text>
          <Text style={styles.muted}>{item.secondaryText}</Text>
        </Pressable>
      )}
    />
  );
}

function Input({ label, style, ...props }) {
  return (
    <View style={[styles.inputWrap, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor="#9ca3af" style={styles.input} {...props} />
    </View>
  );
}

function Button({ title, onPress, secondary, danger }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.button, secondary && styles.buttonSecondary, danger && styles.buttonDanger]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonSecondaryText]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f3f4f6' },
  flex: { flex: 1 },
  header: { backgroundColor: '#111827', padding: 20, paddingTop: 28 },
  logo: { color: '#fff', fontSize: 26, fontWeight: '800' },
  subtitle: { color: '#d1d5db', marginTop: 4 },
  content: { flex: 1, padding: 16 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#111827', marginBottom: 12 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3
  },
  row: { flexDirection: 'row', gap: 10 },
  inputWrap: { flex: 1, marginBottom: 12 },
  label: { color: '#374151', fontWeight: '700', marginBottom: 6 },
  input: { borderWidth: 1, borderColor: '#d1d5db', borderRadius: 12, padding: 12, color: '#111827' },
  button: {
    backgroundColor: '#111827',
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
    flex: 1
  },
  buttonSecondary: { backgroundColor: '#e5e7eb' },
  buttonDanger: { backgroundColor: '#dc2626' },
  buttonText: { color: '#fff', fontWeight: '800' },
  buttonSecondaryText: { color: '#111827' },
  authBar: { padding: 12, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  authText: { color: '#374151', marginBottom: 8 },
  status: { fontSize: 18, fontWeight: '800', color: '#2563eb', marginBottom: 8 },
  muted: { color: '#6b7280', marginBottom: 4 },
  prediction: { padding: 10, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  predictionTitle: { color: '#111827', fontWeight: '700' },
  map: { height: 260, borderRadius: 18, marginTop: 12 },
  buttonRow: { flexDirection: 'row', gap: 10, marginTop: 8 }
});

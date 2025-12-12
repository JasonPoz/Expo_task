import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const INITIAL_REGION = {
  latitude: 58.010455,
  longitude: 56.229443,
  latitudeDelta: 0.015384,
  longitudeDelta: 0.093193,
};

const ASYNC_STORAGE_KEY = "saved_markers";

export default function App() {
  const [markers, setMarkers] = useState<any[]>([]);
  const router = useRouter();

  useEffect(() => {
    loadMarkers();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadMarkers();
    }, [])
  );

  const loadMarkers = async () => {
    const savedMarkers = await AsyncStorage.getItem(ASYNC_STORAGE_KEY);
    if (savedMarkers) {
      setMarkers(JSON.parse(savedMarkers));
    }
  };

  const handleLongPress = async (event: any) => {
    const coordinate = event.nativeEvent.coordinate;

    const newMarkers = [
      ...markers,
      { id: (markers.length + 1).toString(),
        coordinate,
      }
    ];
    setMarkers(newMarkers);
    await AsyncStorage.setItem(ASYNC_STORAGE_KEY, JSON.stringify(newMarkers));
  };

  const handleMarkerPress = (marker: any) => {
    router.push({
      pathname: '/marker/[id]',
      params: {id: marker.id}
    })
  };

  return (
    <View style={{flex: 1}}>
      <MapView style={StyleSheet.absoluteFill}
        provider={PROVIDER_GOOGLE}
        initialRegion={INITIAL_REGION}
        onLongPress={handleLongPress}
        >
          {markers.map((marker) => (
            <Marker
              key={marker.id}
              coordinate={marker.coordinate}
              subtitleVisibility='visible'
              title={`Маркер #${marker.id}`}
              onPress={() => handleMarkerPress(marker)}
              image={require(`@/assets/images/unnamed.jpeg`)}
            />
          ))}
      </MapView>
    </View>
  );
}

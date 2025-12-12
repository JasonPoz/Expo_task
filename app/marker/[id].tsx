import Button from '@/components/Button';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const ASYNC_STORAGE_KEY = "saved_markers";

export default function MarkerDescription() {
    const {id} = useLocalSearchParams();
    const [marker, setMarker] = useState<any>(null);
    const [selectedImages, setSelectedImages] = useState<string[]>([]);
    const router = useRouter();

    useEffect(() => {
        loadMarker();
    }, [id]);

    const loadMarker = async () => {
        try {
        const savedMarkers = await AsyncStorage.getItem(ASYNC_STORAGE_KEY);
        if (savedMarkers) {
            const markers = JSON.parse(savedMarkers);
            const foundMarker = markers.find((m: any) => m.id === id);
            setMarker(foundMarker);
            if (foundMarker.images) {
                    setSelectedImages(foundMarker.images);
                }
        }
        } catch (error) {
        console.log('Ошибка! Не удалось загрузить маркер:', error);
        }
    };

    if (!marker) {
        return (
            <View style={styles.container}>
                <Text>Загрузка маркера...</Text>
            </View>
        );
    }

    const pickImageAsync = async () => {
        let result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
        allowsMultipleSelection: true,
        });

        if (!result.canceled && result.assets) {
            const newImages = result.assets.map(asset => asset.uri);
            const updatedImages = [...selectedImages, ...newImages];
            setSelectedImages(updatedImages);
            await saveImages(updatedImages);
        }
    };

    const saveImages = async (images: string[]) => {
        try {
            const savedMarkers = await AsyncStorage.getItem(ASYNC_STORAGE_KEY);
            if (savedMarkers) {
                const markers = JSON.parse(savedMarkers);
                const updatedMarkers = markers.map((m: any) => 
                    m.id === id ? { ...m, images } : m
                );
                await AsyncStorage.setItem(ASYNC_STORAGE_KEY, JSON.stringify(updatedMarkers));
            }
        } catch (error) {
            Alert.alert('Ошибка', 'Не удалось сохранить фото');
        }
    };

    const deleteImage = (imageUri: string) => {
        const updatedImages = selectedImages.filter(img => img !== imageUri);
        setSelectedImages(updatedImages);
        saveImages(updatedImages);
    };

    const deleteMarkerButtonPress = () => {
        Alert.alert('Удаление',`Вы хотите удалить маркер #${marker.id}`,[{
            text: 'Отмена',
            style: 'cancel'
        },
        {
            text: 'Удалить',
            style: 'destructive',
            onPress: () => deleteMarker()
        }
        ])
    }

    const deleteMarker = async () => {
        try {
            const savedMarkers = await AsyncStorage.getItem(ASYNC_STORAGE_KEY);
            if (savedMarkers) {
                const markers = JSON.parse(savedMarkers);
                const updatedMarkers = markers.filter((m: any) => m.id !== id);
                await AsyncStorage.setItem(ASYNC_STORAGE_KEY, JSON.stringify(updatedMarkers));
                Alert.alert('Успех', `Маркер #${marker.id} удален`);
                router.back();
            }
        } catch (error) {
            Alert.alert('Ошибка', 'Не удалось удалить маркер');
        }
    };    



    return (
        <View style={styles.container}>
            <Text style={styles.title}>Маркер #{id}</Text>
            <Text style={styles.coordinat}>Широта {marker.coordinate.latitude.toFixed(6)}, Долгота: {marker.coordinate.longitude.toFixed(6)}</Text>
            <Button label="Добавить фото" theme="Add" onPress={pickImageAsync}/>
            <Button label="Удалить маркер" theme="Delete" onPress={deleteMarkerButtonPress}/>
            <ScrollView style={styles.imagesContainer}>
                <View style={styles.imagesGrid}>
                    {selectedImages.map((imageUri, index) => (
                        <TouchableOpacity 
                            key={index} 
                            style={styles.imageWrapper}
                            onLongPress={() => deleteImage(imageUri)}
                        >
                            <Image 
                                source={{ uri: imageUri }} 
                                style={styles.gridImage}
                                contentFit="cover"
                            />
                        </TouchableOpacity>
                    ))}
                </View>
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create(
    {
        container: {
            flex: 1,
            margin: 15,
        },
        title: {
            fontSize: 30
        },
        coordinat: {
            marginTop: 10,
        },
        imagesContainer: {
            flex: 1,
            marginVertical: 15,
        },
        imagesGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
        },
        imageWrapper: {
            width: '32%',
            aspectRatio: 1,
            marginBottom: 8,
            borderRadius: 8,
            overflow: 'hidden',
        },
        gridImage: {
            width: '100%',
            height: '100%',
            borderRadius: 8,
        },
    }
)
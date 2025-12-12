import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
    label: string;
    theme: string;
    onPress?: () => void;
};

export default function Button({ label, theme, onPress }: Props) {
    if (theme === "Add") {
        return (
            <View 
                style={styles.buttonContainer}>
                <Pressable
                    style={[styles.button, {backgroundColor: "#46daffff"}]} onPress={onPress}>
                    <Text style={[styles.buttonLabel]}>{label}</Text>
                </Pressable>
            </View>
        );
    }
    else if (theme === "Delete") {
        return (
            <View 
                style={[styles.buttonContainer, {height: 70}]}>
                <Pressable
                    style={[styles.button, {backgroundColor: "#ff5773ff"}]} onPress={onPress}>
                    <Text style={[styles.buttonLabel]}>{label}</Text>
                </Pressable>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    buttonContainer: {
        width: "100%",
        height: 100,
        marginTop: 10,
        marginBottom: 0,
        alignItems: 'center',
        justifyContent: 'center',
        padding: 3,
    },
    button: {
        borderRadius: 10,
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    buttonLabel: {
        color: "#25292e",
        fontSize: 20,
    },
})
import { Alert, Platform } from 'react-native';

/**
 * Cross-platform alert utility.
 * Uses native Alert on iOS/Android and window.alert on web.
 */
export const showAlert = (title: string, message: string, onOk?: () => void) => {
    if (Platform.OS === 'web') {
        window.alert(`${title}\n\n${message}`);
        onOk?.();
    } else {
        Alert.alert(title, message, [{ text: 'OK', onPress: onOk }]);
    }
};

/**
 * Cross-platform confirm dialog.
 * Uses native Alert on iOS/Android and window.confirm on web.
 */
export const showConfirm = (
    title: string,
    message: string,
    onConfirm: () => void,
    onCancel?: () => void
) => {
    if (Platform.OS === 'web') {
        if (window.confirm(`${title}\n\n${message}`)) {
            onConfirm();
        } else {
            onCancel?.();
        }
    } else {
        Alert.alert(title, message, [
            { text: 'Cancel', style: 'cancel', onPress: onCancel },
            { text: 'OK', style: 'destructive', onPress: onConfirm },
        ]);
    }
};

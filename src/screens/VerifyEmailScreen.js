import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TIMER_DURATION = 180; // 3 minutes in seconds
const OTP_LENGTH = 6;

const VerifyEmailScreen = ({ route, navigation }) => {
  const { email } = route.params || { email: '' };
  const [otpValues, setOtpValues] = useState(Array(OTP_LENGTH).fill(''));
  const [timer, setTimer] = useState(TIMER_DURATION);
  const [loading, setLoading] = useState(false);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimer((prevTimer) => {
        if (prevTimer <= 1) {
          clearInterval(interval);
          setCanResend(true);
          return 0;
        }
        return prevTimer - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleOtpChange = (index, value) => {
    if (value.length > 1) {
      value = value.slice(-1); // Take only the last character if multiple are pasted
    }

    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);

    // Auto-focus next input
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (index, key) => {
    if (key === 'Backspace' && !otpValues[index] && index > 0) {
      // Focus previous input on backspace if current is empty
      inputRefs.current[index - 1].focus();
    }
  };

  const handleVerification = async () => {
    const otpCode = otpValues.join('');
    if (otpCode.length !== OTP_LENGTH) {
      Alert.alert('Error', 'Please enter all digits of the verification code.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5064/api/Client/Auth/VerifyEmail', {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          otpCode: otpCode,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert(
          '✅ Email Verified',
          'Your email has been successfully verified. You can now log in to your account.',
          [
            {
              text: 'Go to Login',
              onPress: () => {
                // navigation.navigate('Login');
                console.log('Navigate to login');
              },
            },
          ]
        );
      } else {
        Alert.alert('Verification Failed', data.message || 'Invalid verification code.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to verify email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    if (!canResend) return;

    setLoading(true);
    try {
      const response = await fetch('http://localhost:5064/api/Client/Auth/ResendOtp', {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
        }),
      });

      if (response.ok) {
        // Reset timer and OTP values
        setTimer(TIMER_DURATION);
        setCanResend(false);
        setOtpValues(Array(OTP_LENGTH).fill(''));
        Alert.alert('Success', 'A new verification code has been sent to your email.');
      } else {
        const data = await response.json();
        Alert.alert('Error', data.message || 'Failed to resend code.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to resend verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <Ionicons name="mail-unread" size={32} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>Verify Your Email</Text>
        <Text style={styles.subtitle}>
          We've sent a 6-digit verification code to
        </Text>
        <Text style={styles.email}>{email}</Text>
      </View>

      <View style={styles.otpContainer}>
        {otpValues.map((value, index) => (
          <TextInput
            key={index}
            ref={(ref) => (inputRefs.current[index] = ref)}
            style={[
              styles.otpInput,
              value && styles.otpInputFilled,
              !canResend && styles.otpInputActive,
            ]}
            value={value}
            onChangeText={(text) => handleOtpChange(index, text)}
            onKeyPress={({ nativeEvent: { key } }) => handleKeyPress(index, key)}
            keyboardType="number-pad"
            maxLength={1}
            editable={!loading && timer > 0}
          />
        ))}
      </View>

      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>
          Time remaining: {formatTime(timer)}
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.verifyButton,
          (loading || timer === 0) && styles.buttonDisabled,
        ]}
        onPress={handleVerification}
        disabled={loading || timer === 0}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.verifyButtonText}>Verify Email</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.resendButton, !canResend && styles.resendButtonDisabled]}
        onPress={handleResendCode}
        disabled={!canResend || loading}
      >
        <Text
          style={[
            styles.resendButtonText,
            !canResend && styles.resendButtonTextDisabled,
          ]}
        >
          Resend Code
        </Text>
      </TouchableOpacity>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    backgroundColor: '#1E40AF',
    padding: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 4,
  },
  email: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 32,
    paddingHorizontal: 24,
  },
  otpInput: {
    width: 48,
    height: 56,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    backgroundColor: '#FFFFFF',
    color: '#1E40AF',
  },
  otpInputFilled: {
    borderColor: '#1E40AF',
    backgroundColor: '#EFF6FF',
  },
  otpInputActive: {
    borderColor: '#3B82F6',
  },
  timerContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  timerText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '600',
  },
  verifyButton: {
    backgroundColor: '#1E40AF',
    marginHorizontal: 24,
    marginTop: 32,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#1E40AF',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
  },
  verifyButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resendButton: {
    marginTop: 16,
    padding: 16,
    alignItems: 'center',
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendButtonText: {
    color: '#1E40AF',
    fontSize: 14,
    fontWeight: '600',
  },
  resendButtonTextDisabled: {
    color: '#6B7280',
  },
});

export default VerifyEmailScreen;
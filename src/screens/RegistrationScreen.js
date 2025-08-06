import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FormInput from '../components/FormInput';
import CustomButton from '../components/CustomButton';
import CustomPicker from '../components/Picker';
import PhoneInput from '../components/PhoneInput';

const { width, height } = Dimensions.get('window');

const RegistrationScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    username: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    email: '',
    firstName: '',
    lastName: '',
    age: '',
    gender: 1, // Default to Male (1) but allow changing
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const genderOptions = [
    { label: 'Male', value: 1 },
    { label: 'Female', value: 2 },
  ];


  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePhoneNumber = (phone) => {
    // Allow for country code and phone number
    const phoneRegex = /^\+[1-9]\d{0,3}[1-9]\d{5,14}$/;
    return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
  };

  const validatePassword = (password) => {
    const minLength = password.length >= 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasSpecialChar = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);
    return minLength && hasUppercase && hasSpecialChar;
  };

  const validateForm = () => {
    const newErrors = {};

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    // Phone number validation
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!validatePhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Please enter a valid phone number';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (!validatePassword(formData.password)) {
      newErrors.password = 'Password must be 8+ characters with uppercase and special character';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // First name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    // Last name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    // Age validation
    if (!formData.age.trim()) {
      newErrors.age = 'Age is required';
    } else {
      const ageNum = parseInt(formData.age);
      if (isNaN(ageNum) || ageNum < 0 || ageNum > 120) {
        newErrors.age = 'Please enter a valid age (0-120)';
      }
    }

    // Gender validation
    if (formData.gender === null || formData.gender === undefined) {
      newErrors.gender = 'Please select your gender';
    }
    // Ensure gender is valid enum value (1 or 2)
    else if (![1, 2].includes(Number(formData.gender))) {
      newErrors.gender = 'Invalid gender selection';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData(prevData => ({
      ...prevData,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const handleRegistration = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      // Prepare user data for registration
      // Validate gender is selected before sending
      if (formData.gender === null || formData.gender === undefined) {
        setErrors(prev => ({
          ...prev,
          gender: 'Please select a gender'
        }));
        throw new Error('Please select a gender');
      }

      const userData = {
        username: formData.username,
        phoneNumber: formData.phoneNumber,
        password: formData.password,
        rePassword: formData.confirmPassword,
        email: formData.email,
        firstName: formData.firstName,
        lastName: formData.lastName,
        age: parseInt(formData.age),
        gender: Number(formData.gender) // Explicitly convert to number
      };

      // API endpoint - replace with your actual API URL
      const apiEndpoint = 'http://localhost:5064/api/Client/Auth/RegisterPatient';
      
      console.log('Sending registration data:', userData);
      
      const requestBody = {
        username: userData.username,
        phoneNumber: userData.phoneNumber,
        password: userData.password,
        rePassword: userData.rePassword,
        email: userData.email,
        firstName: userData.firstName,
        lastName: userData.lastName,
        age: Number(userData.age),
        gender: Number(userData.gender)
      };
      
      console.log('Exact request body:', JSON.stringify(requestBody, null, 2));

      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'accept': '*/*',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      let data;
      try {
        // Try to parse JSON response if exists
        const text = await response.text();
        data = text ? JSON.parse(text) : {};
        console.log('API Response:', data);
      } catch (e) {
        // If response is empty or not JSON
        data = {};
        console.log('API Response: Empty or not JSON');
      }

      if (response.ok || response.status === 201) {
        // First show welcome message
        Alert.alert(
          '🏥 Welcome to MediCare+!',
          `Congratulations ${formData.firstName}! Your account has been created successfully.`,
          [
            {
              text: 'OK',
              onPress: () => {
                // Then show next steps
                Alert.alert(
                  '📧 Verification Required',
                  'Please check your email to verify your account.\n\n' +
                  'Important Next Steps:\n\n' +
                  '• Click the verification link in your email\n' +
                  '• Log in to your account\n' +
                  '• Complete your medical profile\n\n' +
                  `We've sent the verification email to: ${formData.email}`,
                  [
                    {
                      text: 'Verify Email',
                      onPress: () => {
                        // Reset form
                        setFormData({
                          username: '',
                          phoneNumber: '',
                          password: '',
                          confirmPassword: '',
                          email: '',
                          firstName: '',
                          lastName: '',
                          age: '',
                          gender: 1,
                        });
                        setErrors({});
                        navigation?.navigate('VerifyEmail', { 
                          email: formData.email,
                        });
                      },
                      style: 'default'
                    },
                    {
                      text: 'Close',
                      style: 'cancel'
                    }
                  ],
                  { cancelable: false }
                );
              }
            }
          ],
          { cancelable: false }
        );
      } else if (!response.ok && response.status !== 201) {
        // Enhanced error handling
        let errorMessage = 'Registration failed. ';
        
        // Handle different types of API error responses
        if (data && data.errors) {
          // If API returns validation errors object
          const errorDetails = Array.isArray(data.errors) 
            ? data.errors.join('\n') 
            : Object.entries(data.errors)
                .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(', ') : msgs}`)
                .join('\n');
          errorMessage += '\n\n' + errorDetails;
        } else if (data && data.message) {
          // If API returns a single error message
          errorMessage += data.message;
        } else if (typeof data === 'string') {
          // If API returns error as string
          errorMessage += data;
        }

        // Show error in a scrollable alert
        Alert.alert(
          '❌ Registration Failed',
          errorMessage,
          [
            {
              text: 'Show Full Error',
              onPress: () => {
                Alert.alert(
                  'Error Details',
                  JSON.stringify(data, null, 2),
                  [{ text: 'OK' }],
                  { cancelable: true }
                );
              }
            },
            { text: 'Try Again' }
          ],
          { cancelable: true }
        );
        
        // Update form errors if API returns field-specific errors
        if (data.errors) {
          setErrors(prev => ({
            ...prev,
            ...Object.keys(data.errors).reduce((acc, field) => {
              acc[field] = Array.isArray(data.errors[field]) 
                ? data.errors[field].join(', ')
                : data.errors[field];
              return acc;
            }, {})
          }));
        }
        
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Registration error:', error);
      
      // If error wasn't already handled above
      if (!error.message.includes('Registration failed')) {
        Alert.alert(
          '❌ Network Error', 
          'Unable to connect to the server. Please check your internet connection and try again.',
          [{ text: 'Try Again' }]
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const navigateToLogin = () => {
    console.log('Navigate to login screen');
    // navigation.navigate('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Modern Header with Blue Design */}
          <View style={styles.headerContainer}>
            <View style={styles.header}>
              <View style={styles.logoContainer}>
                <View style={styles.iconContainer}>
                  <Ionicons name="medical" size={32} color="#FFFFFF" />
                </View>
                <View>
                  <Text style={styles.logoText}>MediCare+</Text>
                  <Text style={styles.subtitle}>Hospital Management</Text>
                </View>
              </View>
              <Text style={styles.welcomeText}>Create Account</Text>
              <Text style={styles.welcomeSubtext}>Join our healthcare community</Text>
            </View>
          </View>

          {/* Registration Form */}
          <View style={styles.formContainer}>
            <FormInput
              label="Username *"
              placeholder="Enter your username"
              value={formData.username || ''}
              onChangeText={(value) => handleInputChange('username', value)}
              error={errors.username}
              autoCapitalize="none"
              editable={true}
            />

            <PhoneInput
              label="Phone Number *"
              value={formData.phoneNumber || ''}
              onChangeText={(value) => handleInputChange('phoneNumber', value)}
              error={errors.phoneNumber}
              editable={true}
            />

            <FormInput
              label="Password *"
              placeholder="Enter your password"
              value={formData.password || ''}
              onChangeText={(value) => handleInputChange('password', value)}
              error={errors.password}
              secureTextEntry={true}
              showPasswordToggle={true}
              editable={true}
              textContentType="oneTimeCode"
              autoComplete="off"
            />

            <FormInput
              label="Confirm Password *"
              placeholder="Re-enter your password"
              value={formData.confirmPassword || ''}
              onChangeText={(value) => handleInputChange('confirmPassword', value)}
              error={errors.confirmPassword}
              secureTextEntry={true}
              showPasswordToggle={true}
              editable={true}
              textContentType="oneTimeCode"
              autoComplete="off"
            />

            <FormInput
              label="Email Address *"
              placeholder="Enter your email"
              value={formData.email || ''}
              onChangeText={(value) => handleInputChange('email', value)}
              error={errors.email}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={true}
            />

            <View style={styles.nameRow}>
              <View style={styles.nameField}>
                <FormInput
                  label="First Name *"
                  placeholder="First name"
                  value={formData.firstName || ''}
                  onChangeText={(value) => handleInputChange('firstName', value)}
                  error={errors.firstName}
                  editable={true}
                />
              </View>
              <View style={styles.nameField}>
                <FormInput
                  label="Last Name *"
                  placeholder="Last name"
                  value={formData.lastName || ''}
                  onChangeText={(value) => handleInputChange('lastName', value)}
                  error={errors.lastName}
                  editable={true}
                />
              </View>
            </View>

            <View style={styles.ageGenderRow}>
              <View style={styles.ageField}>
                <FormInput
                  label="Age *"
                  placeholder="Age"
                  value={formData.age || ''}
                  onChangeText={(value) => handleInputChange('age', value)}
                  error={errors.age}
                  keyboardType="numeric"
                  editable={true}
                />
              </View>
              <View style={styles.genderField}>
                <CustomPicker
                  label="Gender *"
                  placeholder="Select gender"
                  value={formData.gender}
                  onValueChange={(value) => handleInputChange('gender', Number(value))}
                  items={genderOptions}
                  error={errors.gender}
                />
              </View>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleRegistration}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <View style={styles.loadingContainer}>
                  <Ionicons name="reload" size={20} color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>Creating Account...</Text>
                </View>
              ) : (
                <View style={styles.buttonContent}>
                  <Ionicons name="person-add" size={20} color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>Create Account</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Login Link */}
            <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already have an account? </Text>
              <TouchableOpacity onPress={navigateToLogin} style={styles.loginLinkContainer}>
                <Text style={styles.loginLink}>Sign In</Text>
                <Ionicons name="arrow-forward" size={16} color="#1E40AF" />
              </TouchableOpacity>
            </View>

            {/* Terms and Privacy */}
            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By creating an account, you agree to our{' '}
                <Text style={styles.linkText}>Terms of Service</Text> and{' '}
                <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  headerContainer: {
    backgroundColor: '#1E40AF',
    paddingTop: Platform.OS === 'ios' ? 0 : 20,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    color: '#DBEAFE',
    fontWeight: '500',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  welcomeSubtext: {
    fontSize: 16,
    color: '#DBEAFE',
    textAlign: 'center',
  },
  formContainer: {
    backgroundColor: '#FFFFFF',
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    shadowColor: '#1E40AF',
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 8,
  },
  nameRow: {
    flexDirection: 'row',
    gap: 12,
  },
  nameField: {
    flex: 1,
  },
  ageGenderRow: {
    flexDirection: 'row',
    gap: 12,
  },
  ageField: {
    flex: 1,
  },
  genderField: {
    flex: 1.5,
  },
  submitButton: {
    backgroundColor: '#1E40AF',
    marginTop: 32,
    marginBottom: 24,
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#1E40AF',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  loginText: {
    fontSize: 15,
    color: '#6B7280',
  },
  loginLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  loginLink: {
    fontSize: 15,
    color: '#1E40AF',
    fontWeight: '600',
  },
  termsContainer: {
    paddingHorizontal: 8,
  },
  termsText: {
    fontSize: 13,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
  },
  linkText: {
    color: '#1E40AF',
    fontWeight: '600',
  },
});

export default RegistrationScreen;
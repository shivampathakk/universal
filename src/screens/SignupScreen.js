import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Text, TextInput, HelperText, useTheme, Portal, Dialog } from 'react-native-paper';
import { Formik } from 'formik';
import * as Yup from 'yup';
import ImagePicker from 'react-native-image-crop-picker';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { signup, clearAuthError, clearSignupSuccess } from '../store/slices/authSlice';
import { passwordRules } from '../utils/validators';

const SignupSchema = Yup.object().shape({
  name: Yup.string().trim().min(2, 'Enter full name').required('Name is required'),
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required').min(8, 'Minimum 8 characters').matches(passwordRules, 'Must include letters and numbers'),
  image: Yup.string().optional(),
});

export default function SignupScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { loading, error, signupSuccess } = useAppSelector((s) => s.auth);
  const [showPwd, setShowPwd] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);

  const initialValues = useMemo(() => ({ name: '', email: '', password: '', image: '' }), []);

  const pickImage = async (setFieldValue) => {
    try {
      const img = await ImagePicker.openPicker({
        width: 600,
        height: 600,
        cropping: true,
        compressImageQuality: 0.85,
        mediaType: 'photo',
      });
      setFieldValue('image', img.path);
    } catch (e) {}
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 16, backgroundColor: theme.colors.background }}>
      <Card style={{ padding: 16, borderRadius: 18 }} mode="elevated">
        <Text variant="titleLarge">Signup</Text>
        <Text style={{ opacity: 0.75, marginTop: 4 }}>Create your account</Text>

        <Formik
          initialValues={initialValues}
          validationSchema={SignupSchema}
          onSubmit={async (values) => {
            dispatch(clearAuthError());
            try {
              await dispatch(signup(values)).unwrap();
              setSuccessOpen(true);
            } catch (e) {}
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => (
            <>
              <TextInput label="Name" value={values.name} onChangeText={handleChange('name')} onBlur={handleBlur('name')} style={{ marginTop: 14 }} />
              <HelperText type="error" visible={touched.name && !!errors.name}>{errors.name}</HelperText>

              <TextInput label="Email" value={values.email} onChangeText={handleChange('email')} onBlur={handleBlur('email')} autoCapitalize="none" keyboardType="email-address" style={{ marginTop: 6 }} />
              <HelperText type="error" visible={touched.email && !!errors.email}>{errors.email}</HelperText>

              <TextInput
                label="Password"
                value={values.password}
                onChangeText={handleChange('password')}
                onBlur={handleBlur('password')}
                secureTextEntry={!showPwd}
                style={{ marginTop: 6 }}
                right={<TextInput.Icon icon={showPwd ? 'eye-off' : 'eye'} onPress={() => setShowPwd((p) => !p)} />}
              />
              <HelperText type="error" visible={touched.password && !!errors.password}>{errors.password}</HelperText>

              <Button mode="outlined" style={{ marginTop: 8, borderRadius: 12 }} onPress={() => pickImage(setFieldValue)}>
                {values.image ? 'Change Profile Image' : 'Pick Profile Image'}
              </Button>

              {!!error && <Text style={{ color: theme.colors.error, marginTop: 8 }}>{error}</Text>}

              <Button mode="contained" loading={loading} style={{ marginTop: 14, borderRadius: 12 }} onPress={handleSubmit}>
                Create account
              </Button>

              <Button style={{ marginTop: 8 }} onPress={() => navigation.goBack()} textColor={theme.colors.primary}>
                Back to login
              </Button>

              <Portal>
                <Dialog visible={successOpen || signupSuccess} onDismiss={() => {}}>
                  <Dialog.Title>Success</Dialog.Title>
                  <Dialog.Content>
                    <Text>Your account has been created successfully.</Text>
                  </Dialog.Content>
                  <Dialog.Actions>
                    <Button
                      onPress={() => {
                        setSuccessOpen(false);
                        dispatch(clearSignupSuccess());
                        navigation.replace('Login');
                      }}
                    >
                      Go to Login
                    </Button>
                  </Dialog.Actions>
                </Dialog>
              </Portal>
            </>
          )}
        </Formik>
      </Card>
    </View>
  );
}

import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Text, TextInput, HelperText, useTheme } from 'react-native-paper';
import { Formik } from 'formik';
import * as Yup from 'yup';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { login, clearAuthError } from '../store/slices/authSlice';
import { passwordRules } from '../utils/validators';

const LoginSchema = Yup.object().shape({
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required').min(8, 'Minimum 8 characters').matches(passwordRules, 'Must include letters and numbers'),
});

export default function LoginScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [showPwd, setShowPwd] = useState(false);

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 16, backgroundColor: theme.colors.background }}>
      <Card style={{ padding: 16, borderRadius: 18 }} mode="elevated">
        <Text variant="titleLarge">Login</Text>
        <Text style={{ opacity: 0.75, marginTop: 4 }}>Welcome back</Text>

        <Formik
          initialValues={{ email: '', password: '' }}
          validationSchema={LoginSchema}
          onSubmit={(values) => {
            dispatch(clearAuthError());
            dispatch(login(values));
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched }) => (
            <>
              <TextInput
                label="Email"
                value={values.email}
                onChangeText={handleChange('email')}
                onBlur={handleBlur('email')}
                autoCapitalize="none"
                keyboardType="email-address"
                style={{ marginTop: 14 }}
              />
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

              {!!error && <Text style={{ color: theme.colors.error, marginTop: 6 }}>{error}</Text>}

              <Button mode="contained" loading={loading} style={{ marginTop: 14, borderRadius: 12 }} onPress={handleSubmit}>
                Login
              </Button>

              <Button style={{ marginTop: 8 }} onPress={() => navigation.navigate('Signup')} textColor={theme.colors.primary}>
                Create account
              </Button>
            </>
          )}
        </Formik>
      </Card>
    </View>
  );
}

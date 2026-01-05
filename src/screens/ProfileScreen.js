import React, { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Button, Card, Text, useTheme, Portal, Dialog, TextInput, HelperText } from 'react-native-paper';
import { Formik } from 'formik';
import * as Yup from 'yup';
import ImagePicker from 'react-native-image-crop-picker';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout, updateUser, clearAuthError } from '../store/slices/authSlice';
import { passwordRules } from '../utils/validators';

const EditSchema = Yup.object().shape({
  name: Yup.string().trim().min(2, 'Enter full name').required('Name is required'),
  email: Yup.string().trim().email('Enter a valid email').required('Email is required'),
  password: Yup.string().required('Password is required').min(8, 'Minimum 8 characters').matches(passwordRules, 'Must include letters and numbers'),
  image: Yup.string().optional(),
});

export default function ProfileScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const authLoading = useAppSelector((s) => s.auth.loading);
  const authError = useAppSelector((s) => s.auth.error);

  const [editOpen, setEditOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [showPwd, setShowPwd] = useState(false);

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
    <View style={{ flex: 1, padding: 16, backgroundColor: theme.colors.background }}>
      <Card style={{ padding: 16, borderRadius: 18 }} mode="elevated">
        <View style={{ alignItems: 'center', marginBottom: 12 }}>
          {user?.image ? (
            <Avatar.Image size={88} source={{ uri: user.image }} />
          ) : (
            <Avatar.Text size={88} label={(user?.name?.[0] ?? 'U').toUpperCase()} />
          )}
          <Text style={{ marginTop: 10 }} variant="titleLarge">{user?.name}</Text>
          <Text style={{ opacity: 0.75 }}>{user?.email}</Text>
        </View>

        <Button mode="contained" style={{ borderRadius: 12 }} onPress={() => setEditOpen(true)}>
          Edit Profile
        </Button>

        <Button
          mode="outlined"
          style={{ marginTop: 10, borderRadius: 12, borderColor: theme.colors.primary }}
          textColor={theme.colors.primary}
          onPress={() => setLogoutOpen(true)}
        >
          Logout
        </Button>
      </Card>

      <Portal>
        <Dialog visible={editOpen} onDismiss={() => setEditOpen(false)}>
          <Dialog.Title>Edit Profile</Dialog.Title>
          <Dialog.Content>
            <Formik
              initialValues={{ name: user?.name ?? '', email: user?.email ?? '', password: user?.password ?? '', image: user?.image ?? '' }}
              validationSchema={EditSchema}
              onSubmit={async (values) => {
                dispatch(clearAuthError());
                try {
                  await dispatch(updateUser({ id: user.id, patch: {
                    name: values.name.trim(),
                    email: values.email.trim(),
                    password: values.password,
                    image: values.image || '',
                  }})).unwrap();
                  setEditOpen(false);
                } catch (e) {}
              }}
            >
              {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => (
                <>
                  <TextInput label="Name" value={values.name} onChangeText={handleChange('name')} onBlur={handleBlur('name')} style={{ marginTop: 6 }} />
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

                  <Button mode="outlined" style={{ marginTop: 6, borderRadius: 12 }} onPress={() => pickImage(setFieldValue)}>
                    {values.image ? 'Change Image' : 'Pick & Crop Image'}
                  </Button>

                  {!!authError && <Text style={{ color: theme.colors.error, marginTop: 8 }}>{authError}</Text>}

                  <Button mode="contained" loading={authLoading} style={{ marginTop: 12, borderRadius: 12 }} onPress={handleSubmit}>
                    Save
                  </Button>
                </>
              )}
            </Formik>
          </Dialog.Content>
        </Dialog>

        <Dialog visible={logoutOpen} onDismiss={() => setLogoutOpen(false)}>
          <Dialog.Title>Logout?</Dialog.Title>
          <Dialog.Content><Text>Are you sure you want to logout?</Text></Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setLogoutOpen(false)}>Cancel</Button>
            <Button textColor={theme.colors.error} onPress={() => { setLogoutOpen(false); dispatch(logout()); }}>
              Logout
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

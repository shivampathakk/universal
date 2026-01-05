import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, HelperText, Text, TextInput, useTheme, Portal, Dialog } from 'react-native-paper';
import { Formik } from 'formik';
import * as Yup from 'yup';
import ImagePicker from 'react-native-image-crop-picker';

import { jsonHttp } from '../api/http';
import { useAppDispatch } from '../store/hooks';
import { loadProducts } from '../store/slices/productsSlice';

const CreateSchema = Yup.object().shape({
  title: Yup.string().trim().min(3, 'Min 3 characters').required('Title is required'),
  price: Yup.number().typeError('Enter a valid number').positive('Price must be > 0').required('Price is required'),
  category: Yup.string().trim().min(3, 'Min 3 characters').required('Category is required'),
  description: Yup.string().trim().min(10, 'Min 10 characters').required('Description is required'),
  image: Yup.string().trim().required('Image is required'),
});

export default function CreateItemScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const [done, setDone] = useState(false);

  const pickImage = async (setFieldValue) => {
    try {
      const img = await ImagePicker.openPicker({
        width: 900,
        height: 900,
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
        <Text variant="titleLarge">Create Product</Text>
        <Text style={{ opacity: 0.75, marginTop: 4 }}>Add your own item (API-like fields)</Text>

        <Formik
          initialValues={{ title: '', price: '', category: '', description: '', image: '' }}
          validationSchema={CreateSchema}
          onSubmit={async (values, { resetForm }) => {
            const id = `c_${Date.now()}`;
            await jsonHttp.post('/customProducts', {
              id,
              title: values.title.trim(),
              price: Number(values.price),
              description: values.description.trim(),
              category: values.category.trim(),
              image: values.image,
              rating: { rate: 0, count: 0 },
            });
            await dispatch(loadProducts());
            resetForm();
            setDone(true);
          }}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, setFieldValue }) => (
            <>
              <TextInput label="Title" value={values.title} onChangeText={handleChange('title')} onBlur={handleBlur('title')} style={{ marginTop: 14 }} />
              <HelperText type="error" visible={touched.title && !!errors.title}>{errors.title}</HelperText>

              <TextInput label="Price" value={String(values.price)} onChangeText={handleChange('price')} onBlur={handleBlur('price')} keyboardType="numeric" style={{ marginTop: 6 }} />
              <HelperText type="error" visible={touched.price && !!errors.price}>{errors.price}</HelperText>

              <TextInput label="Category" value={values.category} onChangeText={handleChange('category')} onBlur={handleBlur('category')} style={{ marginTop: 6 }} />
              <HelperText type="error" visible={touched.category && !!errors.category}>{errors.category}</HelperText>

              <TextInput label="Description" value={values.description} onChangeText={handleChange('description')} onBlur={handleBlur('description')} multiline numberOfLines={4} style={{ marginTop: 6 }} />
              <HelperText type="error" visible={touched.description && !!errors.description}>{errors.description}</HelperText>

              <Button mode="outlined" style={{ marginTop: 6, borderRadius: 12 }} onPress={() => pickImage(setFieldValue)}>
                {values.image ? 'Change Image' : 'Pick & Crop Image'}
              </Button>
              <HelperText type="error" visible={touched.image && !!errors.image}>{errors.image}</HelperText>

              <Button mode="contained" style={{ marginTop: 12, borderRadius: 12 }} onPress={handleSubmit}>
                Create
              </Button>

              <Portal>
                <Dialog visible={done} onDismiss={() => setDone(false)}>
                  <Dialog.Title>Created</Dialog.Title>
                  <Dialog.Content><Text>Your product was created and added to Home.</Text></Dialog.Content>
                  <Dialog.Actions><Button onPress={() => setDone(false)}>OK</Button></Dialog.Actions>
                </Dialog>
              </Portal>
            </>
          )}
        </Formik>
      </Card>
    </View>
  );
}

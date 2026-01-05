import React, { useEffect, useState } from 'react';
import { Image, ScrollView, View } from 'react-native';
import { Button, Card, Text, useTheme } from 'react-native-paper';

import { fetchRemoteProductDetail, fetchCustomProductDetail } from '../api/productsApi';
import { isCustomId } from '../utils/validators';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import { toggleFavorite } from '../store/slices/favoritesSlice';

export default function DetailsScreen({ route }) {
  const { productId } = route.params;
  const theme = useTheme();
  const user = useAppSelector((s) => s.auth.user);
  const favRows = useAppSelector((s) => s.favorites.items);
  const cartRows = useAppSelector((s) => s.cart.items);
  const dispatch = useAppDispatch();

  const [item, setItem] = useState(null);

  useEffect(() => {
    const load = async () => {
      const idStr = String(productId);
      const data = isCustomId(idStr) ? await fetchCustomProductDetail(idStr) : await fetchRemoteProductDetail(idStr);
      setItem(data);
    };
    load();
  }, [productId]);

  if (!item) return <Text style={{ margin: 16 }}>Loading...</Text>;

  const isFav = favRows.some((r) => String(r.product?.id) === String(item.id));
  const inCart = cartRows.find((r) => String(r.product?.id) === String(item.id));

  const rating = item?.raw?.rating?.rate;
  const count = item?.raw?.rating?.count;

  return (
    <ScrollView contentContainerStyle={{ padding: 12, backgroundColor: theme.colors.background }}>
      <Card style={{ borderRadius: 18, overflow: 'hidden' }} mode="elevated">
        {item.image ? (
          <Image source={{ uri: item.image }} style={{ height: 260, backgroundColor: theme.colors.surfaceVariant }} resizeMode="contain" />
        ) : null}

        <View style={{ padding: 14 }}>
          <Text variant="titleLarge">{item.title}</Text>
          {!!item.subtitle && <Text style={{ marginTop: 4, opacity: 0.75 }}>{item.subtitle}</Text>}

          <Text variant="titleMedium" style={{ marginTop: 10, color: theme.colors.primary }}>
            ₹ {Number(item.price ?? 0).toFixed(2)}
          </Text>

          {typeof rating === 'number' ? (
            <Text style={{ marginTop: 6, opacity: 0.85 }}>
              Rating: {rating} {typeof count === 'number' ? `(${count} reviews)` : ''}
            </Text>
          ) : null}

          {!!item.description && <Text style={{ marginTop: 12 }}>{item.description}</Text>}

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <Button mode={isFav ? 'contained' : 'outlined'} style={{ flex: 1, borderRadius: 12 }} onPress={() => dispatch(toggleFavorite({ userId: user.id, product: item }))}>
              {isFav ? 'Favourited' : 'Add Favourite'}
            </Button>

            <Button mode="contained" style={{ flex: 1, borderRadius: 12 }} onPress={() => dispatch(addToCart({ userId: user.id, product: item }))}>
              {inCart ? 'Add More' : 'Add to Cart'}
            </Button>
          </View>
        </View>
      </Card>
    </ScrollView>
  );
}

import React from 'react';
import { FlatList, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { ProductCard } from '../components/ProductCard';
import { toggleFavorite } from '../store/slices/favoritesSlice';
import { addToCart } from '../store/slices/cartSlice';

export default function FavoritesScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const favRows = useAppSelector((s) => s.favorites.items);
  const cartRows = useAppSelector((s) => s.cart.items);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <FlatList
        data={favRows}
        keyExtractor={(row) => String(row.id)}
        renderItem={({ item }) => {
          const inCart = cartRows.find((r) => String(r.product?.id) === String(item.product?.id));
          return (
            <ProductCard
              product={item.product}
              isFav={true}
              inCartQty={inCart?.qty || 0}
              onPress={() => navigation.navigate('Details', { productId: item.product.id })}
              onFav={() => dispatch(toggleFavorite({ userId: user.id, product: item.product }))}
              onCart={() => dispatch(addToCart({ userId: user.id, product: item.product }))}
            />
          );
        }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 24, opacity: 0.7 }}>No favourites yet</Text>}
      />
    </View>
  );
}

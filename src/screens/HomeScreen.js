import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { Chip, Searchbar, Text, useTheme } from 'react-native-paper';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loadProducts } from '../store/slices/productsSlice';
import { ProductCard } from '../components/ProductCard';
import { toggleFavorite } from '../store/slices/favoritesSlice';
import { addToCart } from '../store/slices/cartSlice';

export default function HomeScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { items, loading } = useAppSelector((s) => s.products);
  const favRows = useAppSelector((s) => s.favorites.items);
  const cartRows = useAppSelector((s) => s.cart.items);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    dispatch(loadProducts());
  }, [dispatch]);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.subtitle).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((p) => {
      const catOk = category === 'All' ? true : String(p.subtitle) === category;
      const qOk = !q ? true :
        String(p.title).toLowerCase().includes(q) ||
        String(p.subtitle || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [items, query, category]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <View style={{ paddingHorizontal: 12, paddingTop: 10 }}>
        <Searchbar placeholder="Search products..." value={query} onChangeText={setQuery} style={{ borderRadius: 14 }} />
      </View>

      <FlatList
        data={categories}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(c) => c}
        style={{ maxHeight: 54, marginTop: 10 }}
        contentContainerStyle={{ paddingHorizontal: 12, gap: 8, paddingBottom: 6 }}
        renderItem={({ item }) => (
          <Chip
            selected={category === item}
            onPress={() => setCategory(item)}
            selectedColor={theme.colors.primary}
            style={{ backgroundColor: category === item ? theme.colors.surfaceVariant : theme.colors.surface }}
          >
            {item}
          </Chip>
        )}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        onRefresh={() => dispatch(loadProducts())}
        refreshing={loading}
        renderItem={({ item }) => {
          const isFav = favRows.some((r) => String(r.product?.id) === String(item.id));
          const inCart = cartRows.find((r) => String(r.product?.id) === String(item.id));
          return (
            <ProductCard
              product={item}
              isFav={isFav}
              inCartQty={inCart?.qty || 0}
              onPress={() => navigation.navigate('Details', { productId: item.id })}
              onFav={() => dispatch(toggleFavorite({ userId: user.id, product: item }))}
              onCart={() => dispatch(addToCart({ userId: user.id, product: item }))}
            />
          );
        }}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 24, opacity: 0.7 }}>No products found</Text>}
      />
    </View>
  );
}

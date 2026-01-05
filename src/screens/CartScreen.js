import React, { useMemo } from 'react';
import { FlatList, View } from 'react-native';
import { Button, Card, IconButton, Text, useTheme } from 'react-native-paper';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { buyNow, decrementQty, incrementQty } from '../store/slices/cartSlice';
import { syncOrders } from '../store/slices/ordersSlice';

export default function CartScreen({ navigation }) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const rows = useAppSelector((s) => s.cart.items);

  const total = useMemo(() => rows.reduce((sum, r) => sum + (Number(r.product?.price ?? 0) * Number(r.qty ?? 1)), 0), [rows]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <FlatList
        data={rows}
        keyExtractor={(r) => String(r.id)}
        contentContainerStyle={{ paddingBottom: 90 }}
        renderItem={({ item }) => (
          <Card style={{ margin: 12, borderRadius: 18, padding: 12 }} mode="elevated">
            <Text variant="titleMedium" numberOfLines={2}>{item.product?.title}</Text>
            <Text style={{ opacity: 0.8, marginTop: 4 }}>₹ {Number(item.product?.price ?? 0).toFixed(2)}</Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
              <IconButton icon="minus" mode="contained" iconColor="white" containerColor={theme.colors.primary}
                onPress={() => dispatch(decrementQty({ userId: user.id, cartRowId: item.id }))} />
              <Text variant="titleMedium" style={{ width: 46, textAlign: 'center' }}>{item.qty}</Text>
              <IconButton icon="plus" mode="contained" iconColor="white" containerColor={theme.colors.primary}
                onPress={() => dispatch(incrementQty({ userId: user.id, cartRowId: item.id }))} />
              <View style={{ flex: 1 }} />
              <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                ₹ {(Number(item.product?.price ?? 0) * Number(item.qty ?? 1)).toFixed(2)}
              </Text>
            </View>
          </Card>
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 24, opacity: 0.7 }}>Cart is empty</Text>}
      />

      <Card style={{ position: 'absolute', left: 12, right: 12, bottom: 12, borderRadius: 18, padding: 12 }} mode="elevated">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="titleMedium">Total</Text>
          <Text variant="titleMedium" style={{ color: theme.colors.primary }}>₹ {total.toFixed(2)}</Text>
        </View>
        <Button
          mode="contained"
          disabled={rows.length === 0}
          style={{ marginTop: 10, borderRadius: 12 }}
          onPress={async () => {
            // Create order, clear cart
            await dispatch(buyNow({ userId: user.id })).unwrap();
            // Refresh orders and switch to Orders tab
            dispatch(syncOrders(user.id));
            navigation.navigate('Orders');
          }}
        >
          Buy Now
        </Button>
      </Card>
    </View>
  );
}

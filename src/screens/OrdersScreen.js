import React, { useEffect } from 'react';
import { FlatList, View } from 'react-native';
import { Card, Text, useTheme } from 'react-native-paper';

import { useAppDispatch, useAppSelector } from '../store/hooks';
import { syncOrders } from '../store/slices/ordersSlice';

function formatDate(iso) {
  try { return new Date(iso).toLocaleString(); } catch { return String(iso); }
}

export default function OrdersScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const { items, loading } = useAppSelector((s) => s.orders);

  useEffect(() => {
    if (user?.id) dispatch(syncOrders(user.id));
  }, [user?.id, dispatch]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <FlatList
        data={items}
        keyExtractor={(o) => String(o.id)}
        refreshing={loading}
        onRefresh={() => dispatch(syncOrders(user.id))}
        renderItem={({ item }) => (
          <Card style={{ margin: 12, borderRadius: 18, padding: 12 }} mode="elevated">
            <Text variant="titleMedium">Order #{item.id}</Text>
            <Text style={{ marginTop: 4, opacity: 0.75 }}>{formatDate(item.createdAt)}</Text>
            <Text style={{ marginTop: 6 }}>Items: {item.items?.length ?? 0}</Text>
            <Text style={{ marginTop: 2 }}>Status: {item.status ?? 'PLACED'}</Text>
            <Text variant="titleMedium" style={{ marginTop: 10, color: theme.colors.primary }}>
              Total: ₹ {Number(item.total ?? 0).toFixed(2)}
            </Text>
          </Card>
        )}
        ListEmptyComponent={<Text style={{ textAlign: 'center', marginTop: 24, opacity: 0.7 }}>No orders yet</Text>}
      />
    </View>
  );
}

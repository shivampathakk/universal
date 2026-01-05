import React from 'react';
import { Image, View } from 'react-native';
import { Card, Text, IconButton, useTheme } from 'react-native-paper';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

export function ProductCard({ product, isFav, inCartQty, onPress, onFav, onCart }) {
  const theme = useTheme();
  const rating = product?.raw?.rating?.rate;
  const count = product?.raw?.rating?.count;

  return (
    <Card style={{ marginHorizontal: 12, marginVertical: 8, borderRadius: 18, overflow: 'hidden' }} onPress={onPress} mode="elevated">
      <View style={{ flexDirection: 'row' }}>
        {product.image ? (
          <Image
            source={{ uri: product.image }}
            style={{ width: 112, height: 112, backgroundColor: theme.colors.surfaceVariant }}
            resizeMode="contain"
          />
        ) : (
          <View style={{ width: 112, height: 112, backgroundColor: theme.colors.surfaceVariant }} />
        )}

        <View style={{ flex: 1, padding: 12 }}>
          <Text variant="titleMedium" numberOfLines={2}>{product.title}</Text>

          {!!product.subtitle && (
            <Text variant="bodySmall" numberOfLines={1} style={{ marginTop: 2, opacity: 0.8 }}>
              {product.subtitle}
            </Text>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
            <Text variant="titleSmall" style={{ color: theme.colors.primary }}>
              ₹ {Number(product.price ?? 0).toFixed(2)}
            </Text>

            {typeof rating === 'number' ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 10 }}>
                <MaterialCommunityIcons name="star" size={16} color={theme.colors.primary} />
                <Text style={{ marginLeft: 4, opacity: 0.85 }}>
                  {rating} {typeof count === 'number' ? `(${count})` : ''}
                </Text>
              </View>
            ) : null}
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 }}>
            <IconButton icon={isFav ? 'heart' : 'heart-outline'} iconColor={isFav ? theme.colors.primary : undefined} onPress={onFav} size={22} />
            <IconButton icon={inCartQty ? 'cart' : 'cart-outline'} iconColor={inCartQty ? theme.colors.primary : undefined} onPress={onCart} size={22} />
          </View>

          {inCartQty ? (
            <View style={{ position: 'absolute', right: 10, bottom: 10 }}>
              <View style={{ backgroundColor: theme.colors.primary, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
                <Text style={{ color: 'white', fontSize: 12 }}>Qty {inCartQty}</Text>
              </View>
            </View>
          ) : null}
        </View>
      </View>
    </Card>
  );
}

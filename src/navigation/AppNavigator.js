import React, { useEffect } from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { syncFavorites } from '../store/slices/favoritesSlice';
import { syncCart } from '../store/slices/cartSlice';
import { syncOrders } from '../store/slices/ordersSlice';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';

import HomeScreen from '../screens/HomeScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import CartScreen from '../screens/CartScreen';
import OrdersScreen from '../screens/OrdersScreen';
import CreateItemScreen from '../screens/CreateItemScreen';
import ProfileScreen from '../screens/ProfileScreen';
import DetailsScreen from '../screens/DetailsScreen';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

function MainTabs() {
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const user = useAppSelector((s) => s.auth.user);

  useEffect(() => {
    if (user?.id) {
      dispatch(syncFavorites(user.id));
      dispatch(syncCart(user.id));
      dispatch(syncOrders(user.id));
    }
  }, [user?.id, dispatch]);

  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: true,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 8 },
        tabBarIcon: ({ color, size }) => {
          const map = {
            Home: 'home-outline',
            Favourites: 'heart-outline',
            Cart: 'cart-outline',
            // Use a widely-available icon name (some icon packs/versions don't include receipt-text-outline)
            Orders: 'file-document',
            Create: 'plus-box-outline',
            Profile: 'account-outline',
          };
          return <MaterialCommunityIcons name={map[route.name] || 'circle-outline'} size={size} color={color} />;
        },
      })}
    >
      <Tabs.Screen name="Home" component={HomeScreen} />
      <Tabs.Screen name="Favourites" component={FavoritesScreen} />
      <Tabs.Screen name="Cart" component={CartScreen} />
      <Tabs.Screen name="Orders" component={OrdersScreen} />
      <Tabs.Screen name="Create" component={CreateItemScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const user = useAppSelector((s) => s.auth.user);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="Details" component={DetailsScreen} options={{ headerShown: true, title: 'Details' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

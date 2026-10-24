import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/theme/colors';

type TabName = 'index' | 'maintenance' | 'profile';

interface TabIcon {
  name: TabName;
  icon: keyof typeof Ionicons.glyphMap;
  iconFilled: keyof typeof Ionicons.glyphMap;
  label: string;
}

const tabs: TabIcon[] = [
  { name: 'index',       icon: 'home-outline',    iconFilled: 'home',    label: 'Inicio' },
  { name: 'maintenance', icon: 'build-outline',   iconFilled: 'build',   label: 'Servicios' },
  { name: 'profile',     icon: 'person-outline',  iconFilled: 'person',  label: 'Perfil' },
];

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: Colors.blue,
        tabBarInactiveTintColor: Colors.text3,
        tabBarLabelStyle: styles.tabLabel,
        tabBarBackground: () => <View style={styles.tabBg} />,
      }}
    >
      {tabs.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.label,
            tabBarIcon: ({ focused, color }) => (
              <Ionicons name={focused ? t.iconFilled : t.icon} size={22} color={color} />
            ),
          }}
        />
      ))}
      {/* Rutas sin tab */}
      <Tabs.Screen name="maintenance/[id]" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="settings/notifications" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="settings/preferences" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="settings/export" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="settings/support" options={{ href: null, headerShown: false }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'transparent',
    borderTopWidth: 1,
    borderTopColor: Colors.glassBorder,
    position: 'absolute',
    elevation: 0,
    height: 64,
    paddingBottom: 8,
  },
  tabBg: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
});

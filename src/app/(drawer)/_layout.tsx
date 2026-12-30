import { Drawer } from 'expo-router/drawer';
import DrawerMenu from '../../components/DrawerMenu';

export default function DrawerLayout() {
  return (
    <Drawer drawerContent={(props) => <DrawerMenu {...props} />}>
      <Drawer.Screen name="index" />
    </Drawer>
  );
}

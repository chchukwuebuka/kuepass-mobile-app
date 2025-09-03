// import { Stack } from "expo-router";

// export default function EventLayout() {
//   return (
//     <Stack>
//       <Stack.Screen name="[id]" options={{ headerShown: false }} />
//       <Stack.Screen name="[id]/validate" options={{ headerShown: false }} />
//     </Stack>
//   );
// }

import { Stack } from "expo-router";

export default function EventLayout() {
  // This Stack will automatically find and manage all screens
  // in the 'event' folder, like [id].tsx and [id]/validate.tsx
  return <Stack screenOptions={{ headerShown: false }} />;
}

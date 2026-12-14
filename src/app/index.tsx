import { View, Text, StyleSheet } from "react-native";

// temporary home screen to check the setup works
export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>JustDoIt</Text>
      <Text style={styles.subtitle}>Setup OK</Text>
    </View>
  );
}

// styles of the screen
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#ffffff",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#216e39",
  },
  subtitle: {
    fontSize: 16,
    color: "#666666",
    marginTop: 8,
  },
});
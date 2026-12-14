import { View, Text, StyleSheet } from "react-native";

// streak grid (the real screen comes in step 4)
export default function Streak() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Your streak will appear here.</Text>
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
  text: {
    color: "#666666",
  },
});
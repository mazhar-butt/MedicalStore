import {
    addDoc,
    collection,
    deleteDoc,
    doc,
    onSnapshot,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { db } from "../firebase";

type Medicine = {
  id: string;
  name: string;
  quantity: string;
};

export default function MedicalStoreScreen() {
  const [medicineName, setMedicineName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const medicinesCollection = collection(db, "medicines");

  // 🔄 Real-time listener
  useEffect(() => {
    const unsubscribe = onSnapshot(medicinesCollection, (snapshot) => {
      const meds: Medicine[] = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...(docSnap.data() as Omit<Medicine, "id">),
      }));
      setMedicines(meds);
    });

    return () => unsubscribe();
  }, []);

  // ➕ Add / ✏️ Update
  const handleSave = async () => {
    if (!medicineName.trim() || !quantity.trim()) {
      Alert.alert("Validation Error", "All fields are required");
      return;
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, "medicines", editingId), {
          name: medicineName,
          quantity,
        });
        setEditingId(null);
      } else {
        await addDoc(medicinesCollection, {
          name: medicineName,
          quantity,
        });
      }

      setMedicineName("");
      setQuantity("");
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  // ✏️ Edit
  const handleEdit = (item: Medicine) => {
    setMedicineName(item.name);
    setQuantity(item.quantity);
    setEditingId(item.id);
  };

  // ❌ Firestore delete
  const deleteMedicine = async (id: string) => {
    try {
      await deleteDoc(doc(db, "medicines", id));
    } catch (error: any) {
      Alert.alert("Error", error.message);
    }
  };

  // 🗑️ Cross-platform delete handler
  const handleDelete = (id: string) => {
    if (Platform.OS === "web") {
      // Web confirmation
      if (window.confirm("Are you sure you want to delete this medicine?")) {
        deleteMedicine(id);
      }
    } else {
      // Mobile confirmation
      Alert.alert(
        "Confirm Delete",
        "Are you sure you want to delete this medicine?",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => deleteMedicine(id),
          },
        ]
      );
    }
  };

  // 📦 Render item
  const renderItem = ({ item }: { item: Medicine }) => (
    <View style={styles.card}>
      <View>
        <Text style={styles.medicineName}>{item.name}</Text>
        <Text style={styles.quantity}>Qty: {item.quantity}</Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          style={styles.editBtn}
          onPress={() => handleEdit(item)}
          accessibilityRole="button"
        >
          <Text style={styles.actionText}>Edit</Text>
        </Pressable>

        <Pressable
          style={styles.deleteBtn}
          onPressIn={() => handleDelete(item.id)} // ✅ WEB FIX
          accessibilityRole="button"
        >
          <Text style={styles.actionText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Medical Store</Text>

      <TextInput
        style={styles.input}
        placeholder="Medicine Name"
        value={medicineName}
        onChangeText={setMedicineName}
      />

      <TextInput
        style={styles.input}
        placeholder="Quantity"
        keyboardType="numeric"
        value={quantity}
        onChangeText={setQuantity}
      />

      <Pressable
        style={styles.saveBtn}
        onPress={handleSave}
        accessibilityRole="button"
      >
        <Text style={styles.saveText}>
          {editingId ? "Update Medicine" : "Add Medicine"}
        </Text>
      </Pressable>

      <FlatList
        data={medicines}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ paddingTop: 20 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No medicines added yet</Text>
        }
      />
    </View>
  );
}

// 🎨 Styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E8F5E9",
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1B5E20",
    textAlign: "center",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#81C784",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  saveBtn: {
    backgroundColor: "#2E7D32",
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 5,
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  medicineName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1B5E20",
  },
  quantity: {
    color: "#388E3C",
    marginTop: 4,
  },
  actions: {
    flexDirection: "row",
  },
  editBtn: {
    backgroundColor: "#66BB6A",
    padding: 8,
    borderRadius: 6,
    marginRight: 6,
  },
  deleteBtn: {
    backgroundColor: "#D32F2F",
    padding: 8,
    borderRadius: 6,
  },
  actionText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    color: "#4CAF50",
  },
});

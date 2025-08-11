import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, TEXTS } from '../utils/constants';
import { deleteMemory, getCustomCategories } from '../storage/memoryStorage';

const MemoryDetailScreen = ({ navigation, route }) => {
  const { memory } = route.params;
  const [allCategories, setAllCategories] = useState([]);

  useEffect(() => {
    loadCustomCategories();
  }, []);

  const loadCustomCategories = async () => {
    try {
      const customCategories = await getCustomCategories();
      setAllCategories(customCategories);
    } catch (error) {
      console.error('Error loading custom categories:', error);
    }
  };

  const getCategoryLabel = (categoryValue) => {
    const category = allCategories.find(cat => cat.value === categoryValue);
    return category ? category.label : categoryValue;
  };

  const handleEdit = () => {
    // Navigate to the root AddMemory tab, then to the form with editing data
    navigation.navigate('AddMemory', {
      screen: 'AddMemoryForm',
      params: { editingMemory: memory }
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar Recuerdo',
      `¿Estás seguro de que quieres eliminar "${memory.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { 
          text: 'Eliminar', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMemory(memory.id);
              Alert.alert('Éxito', 'Recuerdo eliminado exitosamente', [
                { text: 'OK', onPress: () => navigation.goBack() }
              ]);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el recuerdo');
            }
          }
        }
      ]
    );
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderAdditionalEntries = () => {
    if (!memory.additionalEntries || memory.additionalEntries.length === 0) {
      return null;
    }

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Información Adicional:</Text>
        {memory.additionalEntries.map((entry, index) => (
          <View key={index} style={styles.entryItem}>
            <Text style={styles.entryLabel}>{entry.label}:</Text>
            <Text style={styles.entryValue}>{entry.content}</Text>
          </View>
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalle del Recuerdo</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
            <Text style={styles.editButtonText}>✏️</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
            <Text style={styles.deleteButtonText}>🗑️</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{memory.title}</Text>
        </View>

        {/* Date */}
        <View style={styles.infoContainer}>
          <Text style={styles.infoLabel}>Fecha:</Text>
          <Text style={styles.infoValue}>{formatDate(memory.date)}</Text>
        </View>

        {/* Category */}
        <View style={styles.infoContainer}>
          <Text style={styles.infoLabel}>Categoría:</Text>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryText}>{getCategoryLabel(memory.category)}</Text>
          </View>
        </View>

        {/* Image */}
        {memory.image && (
          <View style={styles.imageContainer}>
            <Image source={{ uri: memory.image }} style={styles.image} />
          </View>
        )}

        {/* Notes */}
        {memory.notes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notas:</Text>
            <Text style={styles.notesText}>{memory.notes}</Text>
          </View>
        )}

        {/* Additional Entries */}
        {renderAdditionalEntries()}

        {/* Created/Updated Info */}
        <View style={styles.metadataContainer}>
          <Text style={styles.metadataText}>
            Creado: {formatDate(memory.createdAt)}
          </Text>
          {memory.updatedAt && (
            <Text style={styles.metadataText}>
              Actualizado: {formatDate(memory.updatedAt)}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
    textAlign: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 16,
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: 16,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  titleContainer: {
    marginBottom: SPACING.xl,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    textAlign: 'center',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginRight: SPACING.md,
    minWidth: 80,
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.textSecondary,
    flex: 1,
  },
  categoryTag: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  categoryText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '600',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: BORDER_RADIUS.lg,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  notesText: {
    fontSize: 16,
    color: COLORS.text,
    lineHeight: 24,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  entryItem: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  entryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginRight: SPACING.md,
    minWidth: 100,
  },
  entryValue: {
    fontSize: 14,
    color: COLORS.textSecondary,
    flex: 1,
  },
  metadataContainer: {
    marginTop: SPACING.xl,
    paddingTop: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  metadataText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.xs,
  },
});

export default MemoryDetailScreen; 
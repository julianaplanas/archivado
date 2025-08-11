import React, { useState, useEffect } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, CATEGORIES, TEXTS } from '../utils/constants';
import { getCustomCategories, addCustomCategory } from '../storage/memoryStorage';

const CategorySelectionScreen = ({ navigation }) => {
  const [allCategories, setAllCategories] = useState(CATEGORIES);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategory, setNewCategory] = useState('');

  useEffect(() => {
    loadCustomCategories();
  }, []);



  const loadCustomCategories = async () => {
    try {
      const customCategories = await getCustomCategories();
      setAllCategories([...CATEGORIES, ...customCategories]);
    } catch (error) {
      console.error('Error loading custom categories:', error);
    }
  };

  const handleCategoryPress = (category) => {
    const isSelected = selectedCategories.some(cat => cat.value === category.value);
    
    if (isSelected) {
      setSelectedCategories(selectedCategories.filter(cat => cat.value !== category.value));
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const removeSelectedCategory = (categoryValue) => {
    setSelectedCategories(selectedCategories.filter(cat => cat.value !== categoryValue));
  };

  const addNewCategory = async () => {
    if (newCategory.trim()) {
      try {
        await addCustomCategory(newCategory.trim());
        await loadCustomCategories();
        setNewCategory('');
        setShowAddCategoryModal(false);
      } catch (error) {
        Alert.alert('Error', 'No se pudo agregar la categoría.');
      }
    }
  };

  const handleContinue = () => {
    if (selectedCategories.length === 0) {
      Alert.alert('Selecciona una categoría', 'Por favor selecciona al menos una categoría para continuar.');
      return;
    }
    
    // Navigate to AddMemoryForm with selected categories
    navigation.navigate('AddMemoryForm', { selectedCategories });
  };

  const renderCategoryItem = (category) => {
    const isSelected = selectedCategories.some(cat => cat.value === category.value);
    
    return (
      <TouchableOpacity
        key={category.value}
        style={[
          styles.categoryItem,
          isSelected && styles.categoryItemSelected
        ]}
        onPress={() => handleCategoryPress(category)}
      >
        <Text style={[
          styles.categoryText,
          isSelected && styles.categoryTextSelected
        ]}>
          {category.label}
        </Text>
      </TouchableOpacity>
    );
  };

  const renderSelectedCategory = (category) => (
    <View key={category.value} style={styles.selectedCategoryCard}>
      <Text style={styles.selectedCategoryText}>{category.label}</Text>
      <TouchableOpacity
        style={styles.removeCategoryButton}
        onPress={() => removeSelectedCategory(category.value)}
      >
        <Text style={styles.removeCategoryText}>×</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Selecciona Categoría</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.instructionText}>
          Selecciona una o más categorías que mejor describan tu recuerdo:
        </Text>

        <View style={styles.categoriesContainer}>
          {allCategories.map(renderCategoryItem)}
        </View>

        <TouchableOpacity
          style={styles.addCategoryButton}
          onPress={() => setShowAddCategoryModal(true)}
        >
          <Text style={styles.addCategoryButtonText}>+ Agregar Nueva Categoría</Text>
        </TouchableOpacity>

        {selectedCategories.length > 0 && (
          <View style={styles.selectedContainer}>
            <Text style={styles.selectedTitle}>Categorías Seleccionadas:</Text>
            <View style={styles.selectedCategoriesList}>
              {selectedCategories.map(renderSelectedCategory)}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.continueButton,
            selectedCategories.length === 0 && styles.continueButtonDisabled
          ]}
          onPress={handleContinue}
          disabled={selectedCategories.length === 0}
        >
          <Text style={styles.continueButtonText}>Continuar</Text>
        </TouchableOpacity>
      </View>

      {/* Add Category Modal */}
      <Modal
        visible={showAddCategoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddCategoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Agregar Nueva Categoría</Text>
              <TouchableOpacity
                style={styles.closeModalButton}
                onPress={() => setShowAddCategoryModal(false)}
              >
                <Text style={styles.closeModalText}>×</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.modalBody}>
              <TextInput
                style={styles.modalInput}
                value={newCategory}
                onChangeText={setNewCategory}
                placeholder="Nombre de la categoría"
                placeholderTextColor={COLORS.textSecondary}
              />
              <TouchableOpacity
                style={styles.modalButton}
                onPress={addNewCategory}
              >
                <Text style={styles.modalButtonText}>Agregar Categoría</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  instructionText: {
    fontSize: 16,
    color: COLORS.text,
    marginBottom: SPACING.lg,
    textAlign: 'center',
  },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: SPACING.xl,
  },
  categoryItem: {
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.md,
    width: '48%',
    alignItems: 'center',
    shadowColor: COLORS.text,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryItemSelected: {
    backgroundColor: COLORS.primary,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  categoryTextSelected: {
    color: COLORS.surface,
  },
  addCategoryButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  addCategoryButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
  selectedContainer: {
    marginBottom: SPACING.xl,
  },
  selectedTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  selectedCategoriesList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  selectedCategoryCard: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
  },
  selectedCategoryText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: '600',
    marginRight: SPACING.sm,
  },
  removeCategoryButton: {
    backgroundColor: COLORS.error,
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeCategoryText: {
    color: COLORS.surface,
    fontSize: 14,
    fontWeight: 'bold',
  },
  footer: {
    padding: SPACING.lg,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  continueButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    alignItems: 'center',
  },
  continueButtonDisabled: {
    backgroundColor: COLORS.border,
  },
  continueButtonText: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    width: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    flex: 1,
  },
  closeModalButton: {
    backgroundColor: COLORS.error,
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeModalText: {
    color: COLORS.surface,
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    padding: SPACING.lg,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  modalButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  modalButtonText: {
    color: COLORS.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CategorySelectionScreen; 
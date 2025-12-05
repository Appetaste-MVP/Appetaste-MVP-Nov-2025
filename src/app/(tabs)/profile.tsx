import { Colors } from "@/constants/Colors";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { decode } from 'base64-arraybuffer';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { moderateScale } from "react-native-size-matters";

export default function ProfileScreen() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [userStatus, setUserStatus] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editAvatar, setEditAvatar] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [])
  );

  async function fetchData() {
    try {
      if (!userStatus) setLoading(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: userData } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!userData && user) {
        const { data: newUserData } = await supabase
          .from('users')
          .insert([{
            id: user.id,
            email: user.email,
            first_name: '',
            last_name: '',
            subscription_status: 'free'
          }])
          .select().single();

        if (newUserData) {
          setUserStatus(newUserData);
          setEditFirstName('');
          setEditLastName('');
          setEditAvatar(null);
        }
      } else if (userData) {
        setUserStatus(userData);
        setEditFirstName(userData.first_name || '');
        setEditLastName(userData.last_name || '');
        setEditAvatar(userData.avatar_url || null);
      }

      const { data: prefData } = await supabase
        .from("user_preferences")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (prefData) setProfile(prefData);

    } catch (error) {
      console.log("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }

  const handlePickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
      base64: true, 
    });

    if (!result.canceled) {
      setEditAvatar(result.assets[0].uri);
      setImageBase64(result.assets[0].base64 || null);
    }
  };

  const uploadAvatarImage = async (userId: string) => {
    if (!imageBase64) return null;
    try {
      const filePath = `${userId}/${new Date().getTime()}.png`;
      const contentType = 'image/png';
      const { error } = await supabase.storage
        .from('avatars')
        .upload(filePath, decode(imageBase64), { contentType });
      if (error) throw error;
      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      return data.publicUrl;
    } catch (error) {
      console.log('Upload error:', error);
      return null;
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let finalAvatarUrl = editAvatar;

      if (editAvatar && editAvatar.startsWith('file://')) {
        const uploadedUrl = await uploadAvatarImage(user.id);
        if (uploadedUrl) finalAvatarUrl = uploadedUrl;
      }

      if (newPassword) {
        if (newPassword !== confirmPassword) {
          Alert.alert('Error', 'Passwords do not match.');
          setSaving(false); return;
        }
        if (newPassword.length < 6) {
          Alert.alert('Error', 'Password must be at least 6 characters.');
          setSaving(false); return;
        }
        const { error: passError } = await supabase.auth.updateUser({ password: newPassword });
        if (passError) {
          Alert.alert('Error', passError.message);
          setSaving(false); return;
        }
      }

      const { error } = await supabase
        .from('users')
        .update({
          first_name: editFirstName,
          last_name: editLastName,
          avatar_url: finalAvatarUrl,
        })
        .eq('id', user.id);

      if (error) throw error;

      Alert.alert("Success", "Profile updated.");
      setIsEditing(false);
      setNewPassword('');
      setConfirmPassword('');
      fetchData(); 

    } catch (e) {
      Alert.alert("Error", "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditTastes = () => router.push("/quiz/taste-profile?from=profile");
  const handleUpgrade = () => router.push("/paywall/subscription");
  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/(onboarding)/welcome");
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-GB", {
      year: "numeric", month: "short", day: "numeric",
    });
  };

  const getDaysLeft = (dateString: string) => {
    if (!dateString) return 0;
    const end = new Date(dateString).getTime();
    const now = new Date().getTime();
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={Colors.light.secondary} />
      </View>
    );
  }

  const isPremium = userStatus?.subscription_status === "active";
  const daysLeft = getDaysLeft(userStatus?.trial_end_date);
  const fullName = userStatus?.first_name 
    ? `${userStatus.first_name} ${userStatus.last_name || ''}` 
    : 'Foodie User';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      
      <View style={styles.userCard}>
        <View style={styles.userInfoRow}>
          <TouchableOpacity onPress={() => setIsEditing(true)}>
            {userStatus?.avatar_url ? (
              <Image source={{ uri: userStatus.avatar_url }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitials}>
                  {userStatus?.first_name ? userStatus.first_name[0] : "U"}
                </Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.userDetails}>
            <Text style={styles.userName}>{fullName}</Text>
            <Text style={styles.userEmail}>{userStatus?.email}</Text>
          </View>

          <TouchableOpacity style={styles.editIconBtn} onPress={() => setIsEditing(true)}>
            <Ionicons name="pencil" size={20} color={Colors.light.secondary} />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Subscription</Text>
        <View style={[styles.card, isPremium && styles.premiumBorder]}>
          <View style={styles.subHeader}>
            <View style={[styles.badge, isPremium ? styles.badgePremium : styles.badgeTrial]}>
              <Text style={[styles.badgeText, isPremium ? styles.textPremium : styles.textTrial]}>
                {isPremium ? "PREMIUM" : "FREE PLAN"}
              </Text>
            </View>
            {isPremium && <Ionicons name="star" size={20} color={Colors.light.secondary} />}
          </View>

          <View style={styles.subDetails}>
            {isPremium ? (
              <>
                <Text style={styles.subLabel}>Active until: {formatDate(userStatus?.trial_end_date)}</Text>
                <Text style={styles.subPrice}>£4.99/month</Text>
              </>
            ) : (
              <>
                <Text style={styles.subLabel}>{daysLeft} days left in free trial</Text>
                <Text style={styles.subPrice}>Free Access</Text>
              </>
            )}
          </View>

          <TouchableOpacity
            style={[styles.actionButton, isPremium ? styles.btnManage : styles.btnUpgrade]}
            onPress={handleUpgrade}
          >
            <Text style={[styles.btnText, isPremium ? styles.textManage : styles.textUpgrade]}>
              {isPremium ? "Manage Subscription" : "Upgrade to Premium"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>My Taste Fingerprint</Text>
          <TouchableOpacity onPress={handleEditTastes}>
            <Text style={styles.editLink}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          {profile ? (
            <View style={{ marginBottom: 15 }}>
              <TasteRow label="Sweet" value={profile.sweet_level} />
              <TasteRow label="Salty" value={profile.salty_level} />
              <TasteRow label="Savoury" value={profile.savoury_level} />
              <TasteRow label="Bitter" value={profile.bitter_level} />
              <TasteRow label="Sour" value={profile.sour_level} />
              <TasteRow label="Spice" value={profile.spice_level} />
            </View>
          ) : (
            <Text style={styles.noPreferencesText}>No preferences set yet.</Text>
          )}

          <View style={styles.cardDivider} />

          <Text style={styles.dietLabel}>Dietary Needs & Allergens</Text>
          {profile?.allergens && profile.allergens.length > 0 ? (
            <View style={styles.chipContainer}>
              {profile.allergens.map((item: string, index: number) => (
                <View key={index} style={styles.chip}>
                  <Text style={styles.chipText}>{item}</Text>
                </View>
              ))}
            </View>
          ) : (
            <Text style={styles.noDietText}>None selected.</Text>
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>

      <Modal visible={isEditing} animationType="fade" transparent>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalGlass}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Profile</Text>
              <TouchableOpacity onPress={() => setIsEditing(false)}>
                <Ionicons name="close" size={24} color={Colors.light.text} />
              </TouchableOpacity>
            </View>
            
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.avatarSection}>
                <TouchableOpacity onPress={handlePickImage} activeOpacity={0.8}>
                  <View style={styles.avatarWrapper}>
                    {editAvatar ? (
                      <Image source={{ uri: editAvatar }} style={styles.modalAvatar} />
                    ) : (
                      <View style={styles.modalAvatarEmpty}>
                        <Text style={styles.avatarInitialsLarge}>
                           {userStatus?.first_name ? userStatus.first_name[0] : "U"}
                        </Text>
                      </View>
                    )}
                    <View style={styles.camIconBadge}>
                      <Ionicons name="camera" size={16} color="#FFF" />
                    </View>
                  </View>
                </TouchableOpacity>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.labelMinimal}>FIRST NAME</Text>
                <TextInput 
                  style={styles.inputMinimal} 
                  value={editFirstName} 
                  onChangeText={setEditFirstName}
                  placeholder="First Name"
                  placeholderTextColor={Colors.light.textMuted}
                />
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.labelMinimal}>LAST NAME</Text>
                <TextInput 
                  style={styles.inputMinimal} 
                  value={editLastName} 
                  onChangeText={setEditLastName}
                  placeholder="Last Name"
                  placeholderTextColor={Colors.light.textMuted}
                />
              </View>

              <View style={styles.divider} />
              
              <View style={styles.inputContainer}>
                <Text style={styles.labelMinimal}>NEW PASSWORD</Text>
                <TextInput 
                  style={styles.inputMinimal} 
                  value={newPassword} 
                  onChangeText={setNewPassword}
                  placeholder="Leave blank to keep current"
                  placeholderTextColor={Colors.light.textMuted}
                  secureTextEntry
                />
              </View>

              {newPassword.length > 0 && (
                <View style={styles.inputContainer}>
                  <Text style={styles.labelMinimal}>CONFIRM PASSWORD</Text>
                  <TextInput 
                    style={styles.inputMinimal} 
                    value={confirmPassword} 
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    placeholderTextColor={Colors.light.textMuted}
                    secureTextEntry
                  />
                </View>
              )}

              <View style={styles.modalActions}>
                <TouchableOpacity 
                  style={styles.btnSave} 
                  onPress={handleSaveProfile} 
                  disabled={saving}
                >
                  {saving ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnSaveText}>Save Changes</Text>}
                </TouchableOpacity>

                <TouchableOpacity style={styles.btnCancel} onPress={() => setIsEditing(false)}>
                  <Text style={styles.btnCancelText}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </ScrollView>
  );
}

function TasteRow({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        <View style={styles.barBackground}>
          <View style={[styles.barFill, { width: `${value}%` }]} />
        </View>
        <Text style={styles.rowValue}>{value}%</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: moderateScale(20),
    paddingBottom: moderateScale(40),
    backgroundColor: '#FAFAFA',
    flexGrow: 1,
  },
  centerContainer: {
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center",
  },
  
  userCard: {
    backgroundColor: Colors.light.primary,
    borderRadius: moderateScale(16),
    padding: moderateScale(20),
    marginBottom: moderateScale(30),
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  userInfoRow: {
    flexDirection: 'row', 
    alignItems: 'center',
  },
  avatarPlaceholder: {
    width: moderateScale(50), 
    height: moderateScale(50),
    borderRadius: moderateScale(25), 
    backgroundColor: Colors.light.secondary,
    justifyContent: 'center', 
    alignItems: 'center', 
    marginRight: moderateScale(15),
  },
  avatarImage: {
    width: moderateScale(50), 
    height: moderateScale(50),
    borderRadius: moderateScale(25), 
    marginRight: moderateScale(15),
  },
  avatarInitials: {
    fontFamily: 'Poppins-Bold', 
    fontSize: moderateScale(20), 
    color: '#FFFFFF',
  },
  userDetails: { 
    flex: 1 
  },
  userName: {
    fontFamily: 'Poppins-Bold', 
    fontSize: moderateScale(18), 
    color: Colors.light.text,
  },
  userEmail: {
    fontFamily: 'Poppins-Regular', 
    fontSize: moderateScale(9), 
    color: Colors.light.textMuted, 
    marginTop: -2,
  },
  editIconBtn: {
    padding: moderateScale(6), 
    backgroundColor: Colors.light.secondary + '20',
    borderRadius: moderateScale(20),
    borderWidth: 1,
    borderColor: Colors.light.border,
  },

  section: { 
    marginBottom: moderateScale(25) 
  },
  sectionHeader: {
    flexDirection: "row", 
    justifyContent: "space-between", 
    alignItems: "center", 
    marginBottom: moderateScale(10),
  },
  sectionTitle: {
    fontFamily: 'Poppins-Regular', 
    fontSize: moderateScale(13), 
    color: '#888',
    marginBottom: moderateScale(8),
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginLeft: moderateScale(4),
  },
  editLink: {
    fontFamily: "Poppins-SemiBold", 
    color: Colors.light.secondary,
    fontSize: moderateScale(14),
  },
  card: {
    backgroundColor: '#FFFFFF', 
    borderRadius: moderateScale(12), 
    padding: moderateScale(20),
    borderWidth: 1,
    borderColor: '#EEE',
    shadowColor: "transparent",
    elevation: 0,
  },
  premiumBorder: { 
    borderWidth: 1, 
    borderColor: Colors.light.secondary
  },
  subHeader: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginBottom: moderateScale(10) 
  },
  badge: {
    paddingHorizontal: moderateScale(10), 
    paddingVertical: moderateScale(4), 
    borderRadius: moderateScale(4),
  },
  badgeTrial: { 
    borderWidth: 1,
    borderColor: '#DDD',
  },
  badgePremium: { 
    backgroundColor: Colors.light.secondary
  },
  badgeText: { 
    fontFamily: "Poppins-Bold", 
    fontSize: moderateScale(10), 
    letterSpacing: 0.5 
  },
  textTrial: { 
    color: Colors.light.textMuted 
  },
  textPremium: { 
    color: '#FFFFFF'
  },
  subDetails: { 
    marginBottom: moderateScale(15) 
  },
  subLabel: { 
    fontFamily: "Poppins-Regular", 
    fontSize: moderateScale(14), 
    color: Colors.light.textMuted 
  },
  subPrice: {
    fontFamily: "Poppins-SemiBold", 
    fontSize: moderateScale(16), 
    color: Colors.light.text, 
    marginTop: moderateScale(4),
  },
  actionButton: {
    paddingVertical: moderateScale(12), 
    borderRadius: moderateScale(8), 
    alignItems: "center",
  },
  btnUpgrade: { 
    backgroundColor: Colors.light.secondary
  },
  btnManage: { 
    backgroundColor: '#FFFFFF',
    borderWidth: 1, 
    borderColor: Colors.light.border 
  },
  btnText: { 
    fontFamily: "Poppins-SemiBold", 
    fontSize: moderateScale(14) 
  },
  textUpgrade: { 
    color: '#FFFFFF'
  },
  textManage: { 
    color: Colors.light.text
  },
  row: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: moderateScale(12) 
  },
  rowLabel: {
    width: moderateScale(90), 
    fontFamily: "Poppins-Regular", 
    fontSize: moderateScale(14), 
    color: Colors.light.textMuted,
  },
  rowRight: { 
    flex: 1, 
    flexDirection: "row", 
    alignItems: "center", 
    gap: moderateScale(10) 
  },
  barBackground: {
    flex: 1, 
    height: moderateScale(8), 
    backgroundColor: '#F0F0F0', 
    borderRadius: moderateScale(4), 
    overflow: "hidden",
  },
  barFill: { 
    height: "100%", 
    backgroundColor: Colors.light.secondary,
    borderRadius: moderateScale(4) 
  },
  rowValue: {
    fontFamily: "Poppins-SemiBold", 
    fontSize: moderateScale(12), 
    color: Colors.light.text, 
    width: moderateScale(35), 
    textAlign: "right",
  },
  
  cardDivider: {
    height: 1,
    backgroundColor: '#F0F0F0',
    marginVertical: moderateScale(15),
  },
  dietLabel: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: moderateScale(14),
    color: Colors.light.text,
    marginBottom: moderateScale(10),
  },
  noDietText: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(13),
    color: Colors.light.textMuted,
    fontStyle: 'italic',
    marginBottom: moderateScale(15),
  },

  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: moderateScale(8),
    marginBottom: moderateScale(15),
  },
  chip: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(6),
    borderRadius: moderateScale(20),
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  chipText: {
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(12),
    color: '#555',
  },

  noPreferencesText: { 
    textAlign: "center", 
    color: Colors.light.textMuted,
    fontFamily: "Poppins-Regular",
    marginBottom: 10,
  },
  takeQuizButton: { 
    marginTop: 10 
  },
  takeQuizText: { 
    textAlign: "center", 
    color: Colors.light.secondary,
    fontFamily: "Poppins-SemiBold" 
  },

  outlineButton: { 
    backgroundColor: '#FFFFFF', 
    borderWidth: 1, 
    borderColor: '#DDD', 
    borderRadius: moderateScale(12), 
    paddingVertical: moderateScale(14), 
    alignItems: 'center', 
    width: '100%',
    marginTop: moderateScale(5),
  },
  outlineButtonText: { 
    fontFamily: 'Poppins-Regular', 
    color: '#333', 
    fontSize: moderateScale(15) 
  },

  logoutButton: {
    marginTop: moderateScale(20), 
    paddingVertical: moderateScale(15), 
    backgroundColor: Colors.light.accent + '10',
    borderRadius: moderateScale(12), 
    alignItems: "center", 
    borderWidth: 1, 
    borderColor: Colors.light.accent + '30',
  },
  logoutText: { 
    fontFamily: "Poppins-SemiBold", 
    color: Colors.light.accent,
    fontSize: moderateScale(16) 
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: moderateScale(20),
  },
  modalGlass: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(24),
    padding: moderateScale(24),
    borderWidth: 1,
    borderColor: Colors.light.border,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: moderateScale(10),
  },
  modalTitle: {
    fontFamily: 'Poppins-Bold',
    fontSize: moderateScale(22),
    color: Colors.light.text,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },
  avatarWrapper: {
    position: 'relative',
  },
  modalAvatar: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  modalAvatarEmpty: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    backgroundColor: '#C4C4C4',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  avatarInitialsLarge: {
    fontFamily: 'Poppins-Bold',
    fontSize: moderateScale(40),
    color: '#FFF',
  },
  camIconBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: Colors.light.text,
    width: moderateScale(32),
    height: moderateScale(32),
    borderRadius: moderateScale(16),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  
  inputContainer: {
    marginBottom: moderateScale(18),
  },
  labelMinimal: {
    fontFamily: 'Poppins-Bold',
    fontSize: moderateScale(10),
    color: Colors.light.textMuted,
    letterSpacing: 1,
    marginBottom: moderateScale(4),
    textTransform: 'uppercase',
  },
  inputMinimal: {
    backgroundColor: "white", 
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    paddingVertical: moderateScale(8),
    fontFamily: 'Poppins-SemiBold',
    fontSize: moderateScale(14),
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: moderateScale(8),
    marginBottom: moderateScale(20),
  },

  modalActions: {
    marginTop: moderateScale(12),
    gap: moderateScale(12),
  },
  btnSave: {
    backgroundColor: Colors.light.secondary,
    borderRadius: moderateScale(14),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
  },
  btnSaveText: {
    fontFamily: 'Poppins-Bold',
    color: '#FFFFFF',
    fontSize: moderateScale(15),
    letterSpacing: 0.5,
  },
  btnCancel: {
    paddingVertical: moderateScale(6),
    alignItems: 'center',
  },
  btnCancelText: {
    fontFamily: 'Poppins-SemiBold',
    color: Colors.light.textMuted,
    fontSize: moderateScale(12),
  },
});
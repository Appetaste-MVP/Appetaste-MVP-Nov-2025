// import { Colors } from "@/constants/Colors";
// import { supabase } from "@/lib/supabase";
// import { Ionicons } from "@expo/vector-icons";
// import Checkbox from "expo-checkbox";
// import { router } from "expo-router";
// import { StatusBar } from "expo-status-bar";
// import React, { useState } from "react";
// import {
//   ActivityIndicator,
//   Alert,
//   KeyboardAvoidingView,
//   Modal,
//   Platform,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { moderateScale } from "react-native-size-matters";

// const REDIRECT_URL = 'yourapp://login'; 

// export default function AuthScreen() {
//   const [isLogin, setIsLogin] = useState(true);
//   const [loading, setLoading] = useState(false);
//   const [firstName, setFirstName] = useState("");
//   const [lastName, setLastName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [isChecked, setIsChecked] = useState(false);

//   const [showPassword, setShowPassword] = useState(false);
//   const [showConfirmPassword, setShowConfirmPassword] = useState(false);

//   const [showResetModal, setShowResetModal] = useState(false);
//   const [resetEmail, setResetEmail] = useState("");
//   const [resetLoading, setResetLoading] = useState(false);

//   const [errors, setErrors] = useState({
//     firstName: "",
//     lastName: "",
//     email: "",
//     password: "",
//     confirmPassword: "",
//     agreement: "",
//   });

//   const [showAgreementModal, setShowAgreementModal] = useState(false);
//   const [showVerificationSuccess, setShowVerificationSuccess] = useState(false);
//   const [verificationEmail, setVerificationEmail] = useState("");

//   const handleToggle = (loginState: boolean) => {
//     setIsLogin(loginState);
//     setFirstName("");
//     setLastName("");
//     setPassword("");
//     setConfirmPassword("");
//     setIsChecked(false);
//     setShowPassword(false);
//     setShowConfirmPassword(false);
//     setErrors({
//       firstName: "",
//       lastName: "",
//       email: "",
//       password: "",
//       confirmPassword: "",
//       agreement: "",
//     });
//   };

//   const getFieldError = (field: string, value: string) => {
//     switch (field) {
//       case "firstName":
//         return value.trim() ? "" : "First name is required";
//       case "lastName":
//         return value.trim() ? "" : "Last name is required";
//       case "email":
//         if (!value.trim()) return "Email is required";
//         if (!/\S+@\S+\.\S+/.test(value)) return "Please enter a valid email";
//         return "";
//       case "password":
//         if (!value.trim()) return "Password is required";
//         if (value.length < 6) return "Password must be at least 6 characters";
//         return "";
//       case "confirmPassword":
//         if (!value.trim()) return "Please confirm your password";
//         if (value !== password) return "Passwords do not match";
//         return "";
//       default:
//         return "";
//     }
//   };

//   const handleFieldChange = (field: string, value: string) => {
//     let cleanValue = value;
//     if (field === "email") {
//       cleanValue = value.replace(/\s/g, "");
//     }

//     switch (field) {
//       case "firstName":
//         setFirstName(cleanValue);
//         break;
//       case "lastName":
//         setLastName(cleanValue);
//         break;
//       case "email":
//         setEmail(cleanValue);
//         break;
//       case "password":
//         setPassword(cleanValue);
//         break;
//       case "confirmPassword":
//         setConfirmPassword(cleanValue);
//         break;
//     }
//     if (errors[field as keyof typeof errors]) {
//       setErrors((prev) => ({ ...prev, [field]: "" }));
//     }
//   };

//   const validateForm = () => {
//     const newErrors = {
//       firstName: !isLogin ? getFieldError("firstName", firstName) : "",
//       lastName: !isLogin ? getFieldError("lastName", lastName) : "",
//       email: getFieldError("email", email),
//       password: getFieldError("password", password),
//       confirmPassword: !isLogin
//         ? getFieldError("confirmPassword", confirmPassword)
//         : "",
//       agreement: !isLogin && !isChecked ? "You must accept the agreement" : "",
//     };
//     setErrors(newErrors);
//     return !Object.values(newErrors).some((error) => error !== "");
//   };

//   const resendVerificationEmail = async (emailAddress: string) => {
//     if (!emailAddress) return;
    
//     const { error } = await supabase.auth.resend({
//       type: 'signup',
//       email: emailAddress,
//       options: {
//         emailRedirectTo: 'https://appetaste.netlify.app/very-email'
//       }
//     });

//     if (error) {
//       Alert.alert("Error", "Failed to resend verification email. Please try again.");
//     } else {
//       Alert.alert("Success", "Verification email sent! Please check your inbox.");
//     }
//   };

//   const handleSubmit = async () => {
//     if (!validateForm()) return;

//     setLoading(true);

//     const cleanEmail = email.trim().toLowerCase();
//     const cleanPassword = password.trim();

//     if (isLogin) {
//       const { data: authData, error } = await supabase.auth.signInWithPassword({
//         email: cleanEmail,
//         password: cleanPassword,
//       });

//       if (error) {
//         if (error.message.includes("Email not confirmed") || error.message.includes("not verified")) {
//           Alert.alert(
//             "Email Verification Required",
//             "Please verify your email address before logging in.",
//             [
//               {
//                 text: "Resend Verification Email",
//                 onPress: () => resendVerificationEmail(cleanEmail),
//               },
//               { 
//                 text: "OK", 
//                 style: "default" 
//               },
//             ]
//           );
//         } else {
//           Alert.alert("Login Failed", error.message);
//         }
//       } else {
//         if (authData.user && authData.user.user_metadata) {
//             const { first_name, last_name } = authData.user.user_metadata;
            
//             if (first_name || last_name) {
//                 await supabase.from("users").upsert({
//                     id: authData.user.id,
//                     email: cleanEmail,
//                     first_name: first_name,
//                     last_name: last_name,
//                 });
//             }
//         }

//         try {
//           const { data: preferences } = await supabase
//             .from("user_preferences")
//             .select("user_id")
//             .eq("user_id", authData.user.id)
//             .single();

//           if (preferences) {
//             router.replace("/(tabs)/home");
//           } else {
//             router.replace("/quiz/taste-profile");
//           }
//         } catch (e) {
//           router.replace("/quiz/taste-profile");
//         }
//       }
//     } else {
//       try {
//         const { data: authData, error: authError } = await supabase.auth.signUp({
//           email: cleanEmail,
//           password: cleanPassword,
//           options: {
//             data: {
//               first_name: firstName.trim(),
//               last_name: lastName.trim(),
//             },
//             emailRedirectTo: 'https://appetaste.netlify.app/very-email'
//           },
//         });

//         if (authError) {
//           Alert.alert("Registration Failed", authError.message);
//           setLoading(false);
//           return;
//         }

//         if (authData.user) {
//           if (authData.user.identities?.length === 0) {
//             Alert.alert("User Exists", "This email is already registered. Please login.");
//             setLoading(false);
//             return;
//           }

//           setVerificationEmail(cleanEmail);
//           setShowVerificationSuccess(true);
//         }
//       } catch (error) {
//         console.log("Unexpected error:", error);
//         Alert.alert("Error", "Something went wrong. Please try again.");
//       }
//     }
//     setLoading(false);
//   };

//   const handleResetPassword = async () => {
//     const cleanResetEmail = resetEmail.replace(/\s/g, "").trim();

//     if (!cleanResetEmail) {
//       Alert.alert("Required", "Please enter your email address.");
//       return;
//     }

//     setResetLoading(true);
//     const { error } = await supabase.auth.resetPasswordForEmail(
//       cleanResetEmail,
//       {
//         redirectTo: REDIRECT_URL
//       }
//     );
//     setResetLoading(false);

//     if (error) {
//       Alert.alert("Error", error.message);
//     } else {
//       Alert.alert(
//         "Check your email",
//         "We have sent a password reset link to " + cleanResetEmail
//       );
//       setShowResetModal(false);
//       setResetEmail("");
//     }
//   };

//   const openResetModal = () => {
//     setResetEmail(email);
//     setShowResetModal(true);
//   };

//   const openAgreement = () => setShowAgreementModal(true);

//   const VerificationSuccessModal = () => (
//     <Modal
//       visible={showVerificationSuccess}
//       animationType="fade"
//       transparent={true}
//       onRequestClose={() => setShowVerificationSuccess(false)}
//     >
//       <View style={styles.VerifyModalOverlay}>
//         <View style={styles.VerifyModalContent}>
//           <View style={styles.VerifyModalHeader}>
//             <Text style={styles.VerifyModalTitle}>Verify Your Email</Text>
//             <TouchableOpacity
//               onPress={() => setShowVerificationSuccess(false)}
//               style={styles.VerifyCloseButton}
//             >
//               <Ionicons name="close" size={20} color={Colors.light.text} />
//             </TouchableOpacity>
//           </View>
          
//           <View style={styles.verificationContent}>
//             <Ionicons 
//               name="mail-outline" 
//               size={40} 
//               color={Colors.light.secondary} 
//               style={{ marginBottom: 12 }}
//             />
            
//             <Text style={styles.verificationTitle}>
//               Check Your Inbox!
//             </Text>
            
//             <Text style={styles.verificationText}>
//               We've sent a verification link to:
//             </Text>
            
//             <Text style={styles.verificationEmail}>
//               {verificationEmail}
//             </Text>
            
//             <Text style={styles.verificationInstructions}>
//               Click the link in the email to verify your account.
//               {REDIRECT_URL.startsWith('http') 
//                 ? " You will be directed to our website."
//                 : " It will open the app automatically."}
//             </Text>
            
//             <Text style={styles.verificationNote}>
//               💡 Check your spam folder if you don't see the email.
//             </Text>
//           </View>

//           <View style={styles.VerifyModalButtons}>
//             <TouchableOpacity
//               style={styles.VerifyModalBtnCancel}
//               onPress={() => resendVerificationEmail(verificationEmail)}
//             >
//               <Text style={styles.VerifyModalBtnTextCancel}>
//                 Resend Email
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.VerifyModalBtnSave}
//               onPress={() => {
//                 setShowVerificationSuccess(false);
//                 handleToggle(true);
//               }}
//             >
//               <Text style={styles.VerifyModalBtnTextSave}>Go to Login</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     </Modal>
//   );

//   return (
//     <KeyboardAvoidingView
//       style={styles.container}
//       behavior={Platform.OS === "ios" ? "padding" : undefined}
//     >
//       <StatusBar style="dark" />
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >
//         <View style={styles.header}>
//           <Text style={styles.title}>
//             {isLogin ? "Welcome Back" : "Create Account"}
//           </Text>
//           <Text style={styles.subtitle}>
//             {isLogin ? "Login to continue" : "Sign up to get started"}
//           </Text>
//         </View>

//         <View style={styles.form}>
//           {!isLogin && (
//             <>
//               <TextInput
//                 style={[
//                   styles.input,
//                   errors.firstName ? styles.inputError : null,
//                 ]}
//                 placeholder="First Name"
//                 placeholderTextColor="#999"
//                 value={firstName}
//                 onChangeText={(val) => handleFieldChange("firstName", val)}
//                 editable={!loading}
//                 cursorColor="#000"
//                 selectionColor="#000"
//               />
//               {errors.firstName ? (
//                 <Text style={styles.errorText}>{errors.firstName}</Text>
//               ) : null}

//               <TextInput
//                 style={[
//                   styles.input,
//                   errors.lastName ? styles.inputError : null,
//                 ]}
//                 placeholder="Last Name"
//                 placeholderTextColor="#999"
//                 value={lastName}
//                 onChangeText={(val) => handleFieldChange("lastName", val)}
//                 editable={!loading}
//                 cursorColor="#000"
//                 selectionColor="#000"
//               />
//               {errors.lastName ? (
//                 <Text style={styles.errorText}>{errors.lastName}</Text>
//               ) : null}
//             </>
//           )}

//           <TextInput
//             style={[styles.input, errors.email ? styles.inputError : null]}
//             placeholder="Email"
//             placeholderTextColor="#999"
//             value={email}
//             onChangeText={(val) => handleFieldChange("email", val)}
//             keyboardType="email-address"
//             autoCapitalize="none"
//             editable={!loading}
//             cursorColor="#000"
//             selectionColor="#000"
//           />
//           {errors.email ? (
//             <Text style={styles.errorText}>{errors.email}</Text>
//           ) : null}

//           <View
//             style={[
//               styles.passwordContainer,
//               errors.password ? styles.inputError : null,
//             ]}
//           >
//             <TextInput
//               style={[styles.passwordInput, { color: '#000000' }]}
//               placeholder="Password"
//               placeholderTextColor="#999"
//               value={password}
//               onChangeText={(val) => handleFieldChange("password", val)}
//               secureTextEntry={!showPassword}
//               editable={!loading}
//               cursorColor="#000"
//               selectionColor="#000"
//             />
//             <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
//               <Ionicons
//                 name={showPassword ? "eye-outline" : "eye-off-outline"}
//                 size={moderateScale(20)}
//                 color="#999"
//               />
//             </TouchableOpacity>
//           </View>
//           {errors.password ? (
//             <Text style={styles.errorText}>{errors.password}</Text>
//           ) : null}

//           {isLogin && (
//             <TouchableOpacity
//               onPress={openResetModal}
//               style={styles.forgotContainer}
//             >
//               <Text style={styles.forgotText}>Forgot Password?</Text>
//             </TouchableOpacity>
//           )}

//           {!isLogin && (
//             <>
//               <View
//                 style={[
//                   styles.passwordContainer,
//                   errors.confirmPassword ? styles.inputError : null,
//                 ]}
//               >
//                 <TextInput
//                   style={styles.passwordInput}
//                   placeholder="Confirm Password"
//                   placeholderTextColor="#999"
//                   value={confirmPassword}
//                   onChangeText={(val) =>
//                     handleFieldChange("confirmPassword", val)
//                   }
//                   secureTextEntry={!showConfirmPassword}
//                   editable={!loading}
//                   cursorColor="#000"
//                   selectionColor="#000"
//                 />
//                 <TouchableOpacity
//                   onPress={() => setShowConfirmPassword(!showConfirmPassword)}
//                 >
//                   <Ionicons
//                     name={
//                       showConfirmPassword ? "eye-outline" : "eye-off-outline"
//                     }
//                     size={moderateScale(20)}
//                     color="#999"
//                   />
//                 </TouchableOpacity>
//               </View>
//               {errors.confirmPassword ? (
//                 <Text style={styles.errorText}>{errors.confirmPassword}</Text>
//               ) : null}

//               <View style={styles.checkboxContainer}>
//                 <Checkbox
//                   value={isChecked}
//                   onValueChange={(val) => {
//                     setIsChecked(val);
//                     if (val) setErrors((prev) => ({ ...prev, agreement: "" }));
//                   }}
//                   color={isChecked ? Colors.light.secondary : undefined}
//                   style={{ transform: [{ scale: 0.8 }] }}
//                   disabled={loading}
//                 />
//                 <Text style={styles.checkboxLabel}>
//                   I accept the{" "}
//                   <Text style={styles.agreementLink} onPress={openAgreement}>
//                     terms and conditions
//                   </Text>
//                 </Text>
//               </View>
//               {errors.agreement ? (
//                 <Text style={styles.errorText}>{errors.agreement}</Text>
//               ) : null}
//             </>
//           )}

//           <TouchableOpacity
//             style={[styles.button, loading && styles.buttonDisabled]}
//             onPress={handleSubmit}
//             disabled={loading}
//           >
//             {loading ? (
//               <ActivityIndicator color="#fff" />
//             ) : (
//               <Text style={styles.buttonText}>
//                 {isLogin ? "Login" : "Sign Up"}
//               </Text>
//             )}
//           </TouchableOpacity>

//           <View style={styles.footer}>
//             <Text style={styles.footerText}>
//               {isLogin ? "Don't have an account?" : "Already have an account?"}
//             </Text>
//             <TouchableOpacity
//               onPress={() => handleToggle(!isLogin)}
//               disabled={loading}
//             >
//               <Text style={styles.footerLink}>
//                 {isLogin ? " Sign Up" : " Login"}
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </ScrollView>

//       <Modal
//         visible={showAgreementModal}
//         animationType="slide"
//         transparent={true}
//         onRequestClose={() => setShowAgreementModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Terms & Conditions</Text>
//               <TouchableOpacity
//                 onPress={() => setShowAgreementModal(false)}
//                 style={styles.closeButton}
//               >
//                 <Ionicons name="close" size={24} color={Colors.light.text} />
//               </TouchableOpacity>
//             </View>
//             <ScrollView style={styles.agreementContent}>
//               <Text style={styles.agreementText}>
//                 <Text style={styles.agreementHeading}>
//                   Welcome to Appetaste!{"\n\n"}
//                 </Text>
//                 <Text style={styles.agreementSection}>
//                   1. Acceptance of Terms{"\n"}
//                 </Text>
//                 By creating an account, you agree to be bound by these Terms.
//                 {"\n\n"}
//                 <Text style={styles.agreementSection}>2. Privacy{"\n"}</Text>
//                 Your data is safe with us.{"\n\n"}
//                 (Full terms placeholder...)
//               </Text>
//             </ScrollView>
//             <TouchableOpacity
//               style={styles.agreeButton}
//               onPress={() => {
//                 setShowAgreementModal(false);
//                 setIsChecked(true);
//                 setErrors((prev) => ({ ...prev, agreement: "" }));
//               }}
//             >
//               <Text style={styles.agreeButtonText}>I Understand and Agree</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       <Modal
//         visible={showResetModal}
//         animationType="fade"
//         transparent={true}
//         onRequestClose={() => setShowResetModal(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContent, { maxHeight: 300 }]}>
//             <Text style={styles.modalTitle}>Reset Password</Text>
//             <Text style={styles.modalSubtitle}>
//               Enter your email to receive a reset link.
//             </Text>

//             <TextInput
//               style={styles.input}
//               placeholder="Enter your email"
//               placeholderTextColor="#999"
//               value={resetEmail}
//               onChangeText={(text) => setResetEmail(text.replace(/\s/g, ""))}
//               keyboardType="email-address"
//               autoCapitalize="none"
//               cursorColor="#000"
//               selectionColor="#000"
//             />

//             <View style={styles.modalButtons}>
//               <TouchableOpacity
//                 style={styles.modalBtnCancel}
//                 onPress={() => setShowResetModal(false)}
//               >
//                 <Text style={styles.modalBtnTextCancel}>Cancel</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={styles.modalBtnSave}
//                 onPress={handleResetPassword}
//                 disabled={resetLoading}
//               >
//                 {resetLoading ? (
//                   <ActivityIndicator color="#FFF" />
//                 ) : (
//                   <Text style={styles.modalBtnTextSave}>Send Link</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       <VerificationSuccessModal />
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff" },
//   scrollContent: {
//     flexGrow: 1,
//     padding: moderateScale(30),
//     justifyContent: "center",
//   },
//   header: { marginBottom: moderateScale(30), alignItems: "center" },
//   title: {
//     fontSize: moderateScale(32),
//     fontFamily: "Poppins-Bold",
//     color: "#1A1A1A",
//   },
//   subtitle: {
//     fontSize: moderateScale(16),
//     fontFamily: "Poppins-Regular",
//     color: "#555",
//     marginTop: moderateScale(8),
//   },
//   form: { width: "100%" },
//   input: {
//     height: moderateScale(56),
//     borderColor: "#ddd",
//     borderWidth: 1,
//     borderRadius: moderateScale(12),
//     paddingHorizontal: moderateScale(16),
//     marginBottom: moderateScale(8),
//     fontSize: moderateScale(16),
//     fontFamily: "Poppins-Regular",
//     backgroundColor: "#fff",
//     color: "#000",
//   },
//   inputError: { borderColor: Colors.light.accent, borderWidth: 1 },
//   passwordContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     height: moderateScale(56),
//     borderColor: "#ddd",
//     borderWidth: 1,
//     borderRadius: moderateScale(12),
//     paddingHorizontal: moderateScale(16),
//     marginBottom: moderateScale(8),
//     backgroundColor: "#fff",
//   },
//   passwordInput: {
//     flex: 1,
//     height: "100%",
//     fontSize: moderateScale(16),
//     fontFamily: "Poppins-Regular",
//     color: "#000",
//   },
//   errorText: {
//     color: Colors.light.accent,
//     fontSize: moderateScale(12),
//     fontFamily: "Poppins-Regular",
//     marginBottom: moderateScale(12),
//     marginLeft: moderateScale(4),
//   },
//   forgotContainer: {
//     alignSelf: "flex-end",
//     marginBottom: moderateScale(20),
//     marginTop: moderateScale(-4),
//   },
//   forgotText: {
//     color: Colors.light.secondary,
//     fontFamily: "Poppins-SemiBold",
//     fontSize: moderateScale(14),
//   },
//   checkboxContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: moderateScale(8),
//     marginTop: moderateScale(4),
//   },
//   checkboxLabel: {
//     marginLeft: moderateScale(8),
//     fontSize: moderateScale(14),
//     fontFamily: "Poppins-Regular",
//     color: "#555",
//   },
//   agreementLink: {
//     color: Colors.light.secondary,
//     fontFamily: "Poppins-SemiBold",
//     textDecorationLine: "underline",
//   },
//   button: {
//     backgroundColor: Colors.light.secondary,
//     height: moderateScale(56),
//     borderRadius: moderateScale(28),
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: moderateScale(20),
//     marginTop: moderateScale(10),
//     shadowColor: Colors.light.secondary,
//     shadowOpacity: 0.3,
//     shadowRadius: moderateScale(8),
//     elevation: 4,
//     shadowOffset: { width: 0, height: moderateScale(4) },
//   },
//   buttonDisabled: { opacity: 0.7 },
//   buttonText: {
//     fontSize: moderateScale(18),
//     color: "#fff",
//     fontFamily: "Poppins-SemiBold",
//   },
//   footer: {
//     flexDirection: "row",
//     justifyContent: "center",
//     paddingBottom: moderateScale(20),
//   },
//   footerText: {
//     fontSize: moderateScale(14),
//     color: "#555",
//     fontFamily: "Poppins-Regular",
//   },
//   footerLink: {
//     fontSize: moderateScale(14),
//     color: Colors.light.secondary,
//     fontFamily: "Poppins-SemiBold",
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     padding: moderateScale(20),
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: moderateScale(16),
//     padding: moderateScale(24),
//     maxHeight: "80%",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: moderateScale(16),
//   },
//   modalTitle: {
//     fontSize: moderateScale(20),
//     fontFamily: "Poppins-Bold",
//     color: Colors.light.text,
//   },
//   modalSubtitle: {
//     fontSize: moderateScale(14),
//     fontFamily: "Poppins-Regular",
//     color: "#666",
//     marginBottom: moderateScale(16),
//   },
//   closeButton: { padding: moderateScale(4) },
//   agreementContent: { flex: 1, marginBottom: moderateScale(16) },
//   agreementText: {
//     fontSize: moderateScale(14),
//     fontFamily: "Poppins-Regular",
//     color: Colors.light.text,
//     lineHeight: moderateScale(20),
//   },
//   agreementHeading: {
//     fontSize: moderateScale(18),
//     fontFamily: "Poppins-Bold",
//     color: Colors.light.text,
//   },
//   agreementSection: {
//     fontSize: moderateScale(15),
//     fontFamily: "Poppins-SemiBold",
//     color: Colors.light.text,
//     marginTop: moderateScale(8),
//   },
//   agreeButton: {
//     backgroundColor: Colors.light.secondary,
//     paddingVertical: moderateScale(14),
//     borderRadius: moderateScale(12),
//     alignItems: "center",
//   },
//   agreeButtonText: {
//     color: "#fff",
//     fontSize: moderateScale(16),
//     fontFamily: "Poppins-SemiBold",
//   },
//   modalButtons: {
//     flexDirection: "row",
//     gap: moderateScale(12),
//     marginTop: moderateScale(16),
//   },
//   modalBtnCancel: {
//     flex: 1,
//     paddingVertical: moderateScale(12),
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#DDD",
//     borderRadius: moderateScale(12),
//   },
//   modalBtnSave: {
//     flex: 1,
//     paddingVertical: moderateScale(12),
//     alignItems: "center",
//     backgroundColor: Colors.light.secondary,
//     borderRadius: moderateScale(12),
//   },
//   modalBtnTextCancel: { fontFamily: "Poppins-SemiBold", color: "#666" },
//   modalBtnTextSave: { fontFamily: "Poppins-SemiBold", color: "#FFF" },

//   VerifyModalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: moderateScale(20),
//   },
//   VerifyModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: moderateScale(12),
//     width: "85%",
//     maxWidth: 350,
//     paddingHorizontal: moderateScale(16),
//     paddingTop: moderateScale(16),
//     paddingBottom: moderateScale(12),
//   },
//   VerifyModalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: moderateScale(12),
//   },
//   VerifyModalTitle: {
//     fontSize: moderateScale(16),
//     fontFamily: "Poppins-Bold",
//     color: Colors.light.text,
//   },
//   VerifyCloseButton: { 
//     padding: moderateScale(4) 
//   },
//   verificationContent: {
//     alignItems: "center",
//     marginBottom: moderateScale(16),
//   },
//   verificationTitle: {
//     fontSize: moderateScale(14),
//     fontFamily: "Poppins-Bold",
//     color: Colors.light.text,
//     marginBottom: moderateScale(8),
//     textAlign: "center",
//   },
//   verificationText: {
//     fontSize: moderateScale(12),
//     fontFamily: "Poppins-Regular",
//     color: "#666",
//     textAlign: "center",
//     marginBottom: moderateScale(4),
//   },
//   verificationEmail: {
//     fontSize: moderateScale(11),
//     fontFamily: "Poppins-SemiBold",
//     color: Colors.light.secondary,
//     textAlign: "center",
//     marginBottom: moderateScale(10),
//   },
//   verificationInstructions: {
//     fontSize: moderateScale(11),
//     fontFamily: "Poppins-Regular",
//     color: "#666",
//     textAlign: "center",
//     lineHeight: moderateScale(15),
//     marginBottom: moderateScale(8),
//   },
//   verificationNote: {
//     fontSize: moderateScale(10),
//     fontFamily: "Poppins-Italic",
//     color: "#888",
//     textAlign: "center",
//   },
//   VerifyModalButtons: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     gap: moderateScale(8),
//     marginTop: moderateScale(8),
//   },
//   VerifyModalBtnCancel: {
//     flex: 1,
//     paddingVertical: moderateScale(10),
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: Colors.light.secondary,
//     borderRadius: moderateScale(8),
//   },
//   VerifyModalBtnSave: {
//     flex: 1,
//     paddingVertical: moderateScale(10),
//     alignItems: "center",
//     backgroundColor: Colors.light.secondary,
//     borderRadius: moderateScale(8),
//   },
//   VerifyModalBtnTextCancel: { 
//     fontFamily: "Poppins-SemiBold", 
//     fontSize: moderateScale(12),
//     color: Colors.light.secondary 
//   },
//   VerifyModalBtnTextSave: { 
//     fontFamily: "Poppins-SemiBold", 
//     fontSize: moderateScale(12),
//     color: "#FFF" 
//   },
// });


import { Colors } from "@/constants/Colors";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import Checkbox from "expo-checkbox";
import * as Linking from "expo-linking";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { moderateScale } from "react-native-size-matters";

const REDIRECT_URL = '://login'; 

WebBrowser.maybeCompleteAuthSession();
export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false); // Specific loading state for Google
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChecked, setIsChecked] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const [errors, setErrors] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    agreement: "",
  });

  const [showAgreementModal, setShowAgreementModal] = useState(false);
  const [showVerificationSuccess, setShowVerificationSuccess] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");

  const handleToggle = (loginState: boolean) => {
    setIsLogin(loginState);
    setFirstName("");
    setLastName("");
    setPassword("");
    setConfirmPassword("");
    setIsChecked(false);
    setShowPassword(false);
    setShowConfirmPassword(false);
    setErrors({
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      agreement: "",
    });
  };

  const getFieldError = (field: string, value: string) => {
    switch (field) {
      case "firstName":
        return value.trim() ? "" : "First name is required";
      case "lastName":
        return value.trim() ? "" : "Last name is required";
      case "email":
        if (!value.trim()) return "Email is required";
        if (!/\S+@\S+\.\S+/.test(value)) return "Please enter a valid email";
        return "";
      case "password":
        if (!value.trim()) return "Password is required";
        if (value.length < 6) return "Password must be at least 6 characters";
        return "";
      case "confirmPassword":
        if (!value.trim()) return "Please confirm your password";
        if (value !== password) return "Passwords do not match";
        return "";
      default:
        return "";
    }
  };

  const handleFieldChange = (field: string, value: string) => {
    let cleanValue = value;
    if (field === "email") {
      cleanValue = value.replace(/\s/g, "");
    }

    switch (field) {
      case "firstName":
        setFirstName(cleanValue);
        break;
      case "lastName":
        setLastName(cleanValue);
        break;
      case "email":
        setEmail(cleanValue);
        break;
      case "password":
        setPassword(cleanValue);
        break;
      case "confirmPassword":
        setConfirmPassword(cleanValue);
        break;
    }
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = () => {
    const newErrors = {
      firstName: !isLogin ? getFieldError("firstName", firstName) : "",
      lastName: !isLogin ? getFieldError("lastName", lastName) : "",
      email: getFieldError("email", email),
      password: getFieldError("password", password),
      confirmPassword: !isLogin
        ? getFieldError("confirmPassword", confirmPassword)
        : "",
      agreement: !isLogin && !isChecked ? "You must accept the agreement" : "",
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error !== "");
  };

  const resendVerificationEmail = async (emailAddress: string) => {
    if (!emailAddress) return;
    
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: emailAddress,
      options: {
        emailRedirectTo: 'https://appetaste.netlify.app/very-email'
      }
    });

    if (error) {
      Alert.alert("Error", "Failed to resend verification email. Please try again.");
    } else {
      Alert.alert("Success", "Verification email sent! Please check your inbox.");
    }
  };

 // 3. REPLACE the handleGoogleLogin function with this:
  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      // Create the correct redirect URL for Expo Go (or production)
      const redirectUrl = Linking.createURL('/login');
      
      // LOG THIS URL! You need to add this specific URL to Supabase Dashboard
      console.log("Supabase Redirect URL:", redirectUrl); 

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: redirectUrl,
          skipBrowserRedirect: true, // We will handle opening the browser ourselves
        },
      });

      if (error) throw error;

      if (data?.url) {
        // Open the Auth Session manually
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectUrl);

        // If the user cancels the browser, stop loading
        if (result.type !== "success") {
            setIsGoogleLoading(false);
        }
        // If success, Supabase's onAuthStateChange listener (in your lib/supabase.ts) 
        // should detect the deep link and handle the session automatically.
      }
    } catch (error: any) {
      Alert.alert("Google Login Error", error.message);
      setIsGoogleLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (isLogin) {
      const { data: authData, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password: cleanPassword,
      });

      if (error) {
        if (error.message.includes("Email not confirmed") || error.message.includes("not verified")) {
          Alert.alert(
            "Email Verification Required",
            "Please verify your email address before logging in.",
            [
              {
                text: "Resend Verification Email",
                onPress: () => resendVerificationEmail(cleanEmail),
              },
              { 
                text: "OK", 
                style: "default" 
              },
            ]
          );
        } else {
          Alert.alert("Login Failed", error.message);
        }
      } else {
        if (authData.user && authData.user.user_metadata) {
            const { first_name, last_name } = authData.user.user_metadata;
            
            if (first_name || last_name) {
                await supabase.from("users").upsert({
                    id: authData.user.id,
                    email: cleanEmail,
                    first_name: first_name,
                    last_name: last_name,
                });
            }
        }

        try {
          const { data: preferences } = await supabase
            .from("user_preferences")
            .select("user_id")
            .eq("user_id", authData.user.id)
            .single();

          if (preferences) {
            router.replace("/(tabs)/home");
          } else {
            router.replace("/quiz/taste-profile");
          }
        } catch (e) {
          router.replace("/quiz/taste-profile");
        }
      }
    } else {
      try {
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: {
            data: {
              first_name: firstName.trim(),
              last_name: lastName.trim(),
            },
            emailRedirectTo: 'https://appetaste.netlify.app/very-email'
          },
        });

        if (authError) {
          Alert.alert("Registration Failed", authError.message);
          setLoading(false);
          return;
        }

        if (authData.user) {
          if (authData.user.identities?.length === 0) {
            Alert.alert("User Exists", "This email is already registered. Please login.");
            setLoading(false);
            return;
          }

          setVerificationEmail(cleanEmail);
          setShowVerificationSuccess(true);
        }
      } catch (error) {
        console.log("Unexpected error:", error);
        Alert.alert("Error", "Something went wrong. Please try again.");
      }
    }
    setLoading(false);
  };

  const handleResetPassword = async () => {
    const cleanResetEmail = resetEmail.replace(/\s/g, "").trim();

    if (!cleanResetEmail) {
      Alert.alert("Required", "Please enter your email address.");
      return;
    }

    setResetLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(
      cleanResetEmail,
      {
        redirectTo: REDIRECT_URL
      }
    );
    setResetLoading(false);

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert(
        "Check your email",
        "We have sent a password reset link to " + cleanResetEmail
      );
      setShowResetModal(false);
      setResetEmail("");
    }
  };

  const openResetModal = () => {
    setResetEmail(email);
    setShowResetModal(true);
  };

  const openAgreement = () => setShowAgreementModal(true);

  const VerificationSuccessModal = () => (
    <Modal
      visible={showVerificationSuccess}
      animationType="fade"
      transparent={true}
      onRequestClose={() => setShowVerificationSuccess(false)}
    >
      <View style={styles.VerifyModalOverlay}>
        <View style={styles.VerifyModalContent}>
          <View style={styles.VerifyModalHeader}>
            <Text style={styles.VerifyModalTitle}>Verify Your Email</Text>
            <TouchableOpacity
              onPress={() => setShowVerificationSuccess(false)}
              style={styles.VerifyCloseButton}
            >
              <Ionicons name="close" size={20} color={Colors.light.text} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.verificationContent}>
            <Ionicons 
              name="mail-outline" 
              size={40} 
              color={Colors.light.secondary} 
              style={{ marginBottom: 12 }}
            />
            
            <Text style={styles.verificationTitle}>
              Check Your Inbox!
            </Text>
            
            <Text style={styles.verificationText}>
              We've sent a verification link to:
            </Text>
            
            <Text style={styles.verificationEmail}>
              {verificationEmail}
            </Text>
            
            <Text style={styles.verificationInstructions}>
              Click the link in the email to verify your account.
              {REDIRECT_URL.startsWith('http') 
                ? " You will be directed to our website."
                : " It will open the app automatically."}
            </Text>
            
            <Text style={styles.verificationNote}>
              💡 Check your spam folder if you don't see the email.
            </Text>
          </View>

          <View style={styles.VerifyModalButtons}>
            <TouchableOpacity
              style={styles.VerifyModalBtnCancel}
              onPress={() => resendVerificationEmail(verificationEmail)}
            >
              <Text style={styles.VerifyModalBtnTextCancel}>
                Resend Email
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.VerifyModalBtnSave}
              onPress={() => {
                setShowVerificationSuccess(false);
                handleToggle(true);
              }}
            >
              <Text style={styles.VerifyModalBtnTextSave}>Go to Login</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="dark" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>
            {isLogin ? "Welcome Back" : "Create Account"}
          </Text>
          <Text style={styles.subtitle}>
            {isLogin ? "Login to continue" : "Sign up to get started"}
          </Text>
        </View>

        <View style={styles.form}>
          {!isLogin && (
            <>
              <TextInput
                style={[
                  styles.input,
                  errors.firstName ? styles.inputError : null,
                ]}
                placeholder="First Name"
                placeholderTextColor="#999"
                value={firstName}
                onChangeText={(val) => handleFieldChange("firstName", val)}
                editable={!loading}
                cursorColor="#000"
                selectionColor="#000"
              />
              {errors.firstName ? (
                <Text style={styles.errorText}>{errors.firstName}</Text>
              ) : null}

              <TextInput
                style={[
                  styles.input,
                  errors.lastName ? styles.inputError : null,
                ]}
                placeholder="Last Name"
                placeholderTextColor="#999"
                value={lastName}
                onChangeText={(val) => handleFieldChange("lastName", val)}
                editable={!loading}
                cursorColor="#000"
                selectionColor="#000"
              />
              {errors.lastName ? (
                <Text style={styles.errorText}>{errors.lastName}</Text>
              ) : null}
            </>
          )}

          <TextInput
            style={[styles.input, errors.email ? styles.inputError : null]}
            placeholder="Email"
            placeholderTextColor="#999"
            value={email}
            onChangeText={(val) => handleFieldChange("email", val)}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
            cursorColor="#000"
            selectionColor="#000"
          />
          {errors.email ? (
            <Text style={styles.errorText}>{errors.email}</Text>
          ) : null}

          <View
            style={[
              styles.passwordContainer,
              errors.password ? styles.inputError : null,
            ]}
          >
            <TextInput
              style={[styles.passwordInput, { color: '#000000' }]}
              placeholder="Password"
              placeholderTextColor="#999"
              value={password}
              onChangeText={(val) => handleFieldChange("password", val)}
              secureTextEntry={!showPassword}
              editable={!loading}
              cursorColor="#000"
              selectionColor="#000"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? "eye-outline" : "eye-off-outline"}
                size={moderateScale(20)}
                color="#999"
              />
            </TouchableOpacity>
          </View>
          {errors.password ? (
            <Text style={styles.errorText}>{errors.password}</Text>
          ) : null}

          {isLogin && (
            <TouchableOpacity
              onPress={openResetModal}
              style={styles.forgotContainer}
            >
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          )}

          {!isLogin && (
            <>
              <View
                style={[
                  styles.passwordContainer,
                  errors.confirmPassword ? styles.inputError : null,
                ]}
              >
                <TextInput
                  style={styles.passwordInput}
                  placeholder="Confirm Password"
                  placeholderTextColor="#999"
                  value={confirmPassword}
                  onChangeText={(val) =>
                    handleFieldChange("confirmPassword", val)
                  }
                  secureTextEntry={!showConfirmPassword}
                  editable={!loading}
                  cursorColor="#000"
                  selectionColor="#000"
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  <Ionicons
                    name={
                      showConfirmPassword ? "eye-outline" : "eye-off-outline"
                    }
                    size={moderateScale(20)}
                    color="#999"
                  />
                </TouchableOpacity>
              </View>
              {errors.confirmPassword ? (
                <Text style={styles.errorText}>{errors.confirmPassword}</Text>
              ) : null}

              <View style={styles.checkboxContainer}>
                <Checkbox
                  value={isChecked}
                  onValueChange={(val) => {
                    setIsChecked(val);
                    if (val) setErrors((prev) => ({ ...prev, agreement: "" }));
                  }}
                  color={isChecked ? Colors.light.secondary : undefined}
                  style={{ transform: [{ scale: 0.8 }] }}
                  disabled={loading}
                />
                <Text style={styles.checkboxLabel}>
                  I accept the{" "}
                  <Text style={styles.agreementLink} onPress={openAgreement}>
                    terms and conditions
                  </Text>
                </Text>
              </View>
              {errors.agreement ? (
                <Text style={styles.errorText}>{errors.agreement}</Text>
              ) : null}
            </>
          )}

          {/* Regular Login/Signup Button */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading || isGoogleLoading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {isLogin ? "Login" : "Sign Up"}
              </Text>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.dividerContainer}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Or continue with</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Google Button */}
          <TouchableOpacity
            style={[styles.googleButton, isGoogleLoading && styles.buttonDisabled]}
            onPress={handleGoogleLogin}
            disabled={loading || isGoogleLoading}
          >
             {isGoogleLoading ? (
               <ActivityIndicator color="#000" />
             ) : (
               <>
                 <Ionicons name="logo-google" size={20} color="#000" style={styles.googleIcon} />
                 <Text style={styles.googleButtonText}>Sign in with Google</Text>
               </>
             )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {isLogin ? "Don't have an account?" : "Already have an account?"}
            </Text>
            <TouchableOpacity
              onPress={() => handleToggle(!isLogin)}
              disabled={loading}
            >
              <Text style={styles.footerLink}>
                {isLogin ? " Sign Up" : " Login"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal
        visible={showAgreementModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAgreementModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Terms & Conditions</Text>
              <TouchableOpacity
                onPress={() => setShowAgreementModal(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={24} color={Colors.light.text} />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.agreementContent}>
              <Text style={styles.agreementText}>
                <Text style={styles.agreementHeading}>
                  Welcome to Appetaste!{"\n\n"}
                </Text>
                <Text style={styles.agreementSection}>
                  1. Acceptance of Terms{"\n"}
                </Text>
                By creating an account, you agree to be bound by these Terms.
                {"\n\n"}
                <Text style={styles.agreementSection}>2. Privacy{"\n"}</Text>
                Your data is safe with us.{"\n\n"}
                (Full terms placeholder...)
              </Text>
            </ScrollView>
            <TouchableOpacity
              style={styles.agreeButton}
              onPress={() => {
                setShowAgreementModal(false);
                setIsChecked(true);
                setErrors((prev) => ({ ...prev, agreement: "" }));
              }}
            >
              <Text style={styles.agreeButtonText}>I Understand and Agree</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Modal
        visible={showResetModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowResetModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: 300 }]}>
            <Text style={styles.modalTitle}>Reset Password</Text>
            <Text style={styles.modalSubtitle}>
              Enter your email to receive a reset link.
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              value={resetEmail}
              onChangeText={(text) => setResetEmail(text.replace(/\s/g, ""))}
              keyboardType="email-address"
              autoCapitalize="none"
              cursorColor="#000"
              selectionColor="#000"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalBtnCancel}
                onPress={() => setShowResetModal(false)}
              >
                <Text style={styles.modalBtnTextCancel}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.modalBtnSave}
                onPress={handleResetPassword}
                disabled={resetLoading}
              >
                {resetLoading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.modalBtnTextSave}>Send Link</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <VerificationSuccessModal />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContent: {
    flexGrow: 1,
    padding: moderateScale(30),
    justifyContent: "center",
  },
  header: { marginBottom: moderateScale(30), alignItems: "center" },
  title: {
    fontSize: moderateScale(32),
    fontFamily: "Poppins-Bold",
    color: "#1A1A1A",
  },
  subtitle: {
    fontSize: moderateScale(16),
    fontFamily: "Poppins-Regular",
    color: "#555",
    marginTop: moderateScale(8),
  },
  form: { width: "100%" },
  input: {
    height: moderateScale(56),
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(8),
    fontSize: moderateScale(16),
    fontFamily: "Poppins-Regular",
    backgroundColor: "#fff",
    color: "#000",
  },
  inputError: { borderColor: Colors.light.accent, borderWidth: 1 },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: moderateScale(56),
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    marginBottom: moderateScale(8),
    backgroundColor: "#fff",
  },
  passwordInput: {
    flex: 1,
    height: "100%",
    fontSize: moderateScale(16),
    fontFamily: "Poppins-Regular",
    color: "#000",
  },
  errorText: {
    color: Colors.light.accent,
    fontSize: moderateScale(12),
    fontFamily: "Poppins-Regular",
    marginBottom: moderateScale(12),
    marginLeft: moderateScale(4),
  },
  forgotContainer: {
    alignSelf: "flex-end",
    marginBottom: moderateScale(20),
    marginTop: moderateScale(-4),
  },
  forgotText: {
    color: Colors.light.secondary,
    fontFamily: "Poppins-SemiBold",
    fontSize: moderateScale(14),
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: moderateScale(8),
    marginTop: moderateScale(4),
  },
  checkboxLabel: {
    marginLeft: moderateScale(8),
    fontSize: moderateScale(14),
    fontFamily: "Poppins-Regular",
    color: "#555",
  },
  agreementLink: {
    color: Colors.light.secondary,
    fontFamily: "Poppins-SemiBold",
    textDecorationLine: "underline",
  },
  button: {
    backgroundColor: Colors.light.secondary,
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: moderateScale(20),
    marginTop: moderateScale(10),
    shadowColor: Colors.light.secondary,
    shadowOpacity: 0.3,
    shadowRadius: moderateScale(8),
    elevation: 4,
    shadowOffset: { width: 0, height: moderateScale(4) },
  },
  buttonDisabled: { opacity: 0.7 },
  buttonText: {
    fontSize: moderateScale(18),
    color: "#fff",
    fontFamily: "Poppins-SemiBold",
  },
  // NEW STYLES FOR GOOGLE AUTH
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: moderateScale(20),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#DDD',
  },
  dividerText: {
    marginHorizontal: moderateScale(10),
    color: '#999',
    fontFamily: 'Poppins-Regular',
    fontSize: moderateScale(14),
  },
  googleButton: {
    flexDirection: 'row',
    height: moderateScale(56),
    borderRadius: moderateScale(28),
    justifyContent: "center",
    alignItems: "center",
    marginBottom: moderateScale(20),
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  googleIcon: {
    marginRight: moderateScale(10),
  },
  googleButtonText: {
    fontSize: moderateScale(16),
    color: "#000",
    fontFamily: "Poppins-SemiBold",
  },
  // END NEW STYLES
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    paddingBottom: moderateScale(20),
  },
  footerText: {
    fontSize: moderateScale(14),
    color: "#555",
    fontFamily: "Poppins-Regular",
  },
  footerLink: {
    fontSize: moderateScale(14),
    color: Colors.light.secondary,
    fontFamily: "Poppins-SemiBold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: moderateScale(20),
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    padding: moderateScale(24),
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: moderateScale(16),
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontFamily: "Poppins-Bold",
    color: Colors.light.text,
  },
  modalSubtitle: {
    fontSize: moderateScale(14),
    fontFamily: "Poppins-Regular",
    color: "#666",
    marginBottom: moderateScale(16),
  },
  closeButton: { padding: moderateScale(4) },
  agreementContent: { flex: 1, marginBottom: moderateScale(16) },
  agreementText: {
    fontSize: moderateScale(14),
    fontFamily: "Poppins-Regular",
    color: Colors.light.text,
    lineHeight: moderateScale(20),
  },
  agreementHeading: {
    fontSize: moderateScale(18),
    fontFamily: "Poppins-Bold",
    color: Colors.light.text,
  },
  agreementSection: {
    fontSize: moderateScale(15),
    fontFamily: "Poppins-SemiBold",
    color: Colors.light.text,
    marginTop: moderateScale(8),
  },
  agreeButton: {
    backgroundColor: Colors.light.secondary,
    paddingVertical: moderateScale(14),
    borderRadius: moderateScale(12),
    alignItems: "center",
  },
  agreeButtonText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontFamily: "Poppins-SemiBold",
  },
  modalButtons: {
    flexDirection: "row",
    gap: moderateScale(12),
    marginTop: moderateScale(16),
  },
  modalBtnCancel: {
    flex: 1,
    paddingVertical: moderateScale(12),
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: moderateScale(12),
  },
  modalBtnSave: {
    flex: 1,
    paddingVertical: moderateScale(12),
    alignItems: "center",
    backgroundColor: Colors.light.secondary,
    borderRadius: moderateScale(12),
  },
  modalBtnTextCancel: { fontFamily: "Poppins-SemiBold", color: "#666" },
  modalBtnTextSave: { fontFamily: "Poppins-SemiBold", color: "#FFF" },

  VerifyModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: moderateScale(20),
  },
  VerifyModalContent: {
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    width: "85%",
    maxWidth: 350,
    paddingHorizontal: moderateScale(16),
    paddingTop: moderateScale(16),
    paddingBottom: moderateScale(12),
  },
  VerifyModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: moderateScale(12),
  },
  VerifyModalTitle: {
    fontSize: moderateScale(16),
    fontFamily: "Poppins-Bold",
    color: Colors.light.text,
  },
  VerifyCloseButton: { 
    padding: moderateScale(4) 
  },
  verificationContent: {
    alignItems: "center",
    marginBottom: moderateScale(16),
  },
  verificationTitle: {
    fontSize: moderateScale(14),
    fontFamily: "Poppins-Bold",
    color: Colors.light.text,
    marginBottom: moderateScale(8),
    textAlign: "center",
  },
  verificationText: {
    fontSize: moderateScale(12),
    fontFamily: "Poppins-Regular",
    color: "#666",
    textAlign: "center",
    marginBottom: moderateScale(4),
  },
  verificationEmail: {
    fontSize: moderateScale(11),
    fontFamily: "Poppins-SemiBold",
    color: Colors.light.secondary,
    textAlign: "center",
    marginBottom: moderateScale(10),
  },
  verificationInstructions: {
    fontSize: moderateScale(11),
    fontFamily: "Poppins-Regular",
    color: "#666",
    textAlign: "center",
    lineHeight: moderateScale(15),
    marginBottom: moderateScale(8),
  },
  verificationNote: {
    fontSize: moderateScale(10),
    fontFamily: "Poppins-Italic",
    color: "#888",
    textAlign: "center",
  },
  VerifyModalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: moderateScale(8),
    marginTop: moderateScale(8),
  },
  VerifyModalBtnCancel: {
    flex: 1,
    paddingVertical: moderateScale(10),
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.light.secondary,
    borderRadius: moderateScale(8),
  },
  VerifyModalBtnSave: {
    flex: 1,
    paddingVertical: moderateScale(10),
    alignItems: "center",
    backgroundColor: Colors.light.secondary,
    borderRadius: moderateScale(8),
  },
  VerifyModalBtnTextCancel: { 
    fontFamily: "Poppins-SemiBold", 
    fontSize: moderateScale(12),
    color: Colors.light.secondary 
  },
  VerifyModalBtnTextSave: { 
    fontFamily: "Poppins-SemiBold", 
    fontSize: moderateScale(12),
    color: "#FFF" 
  },
});
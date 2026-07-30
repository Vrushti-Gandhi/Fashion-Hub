import api from './api';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
}

export interface VerifyOtpPayload {
  email: string;
  otp: string;
}

export interface ResendOtpPayload {
  email: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface ForgotPasswordPayload {
  email: string;
}

export interface VerifyResetOtpPayload {
  email: string;
  otp: string;
}

export interface ResetPasswordPayload {
  email: string;
  otp: string;
  password: string;
  confirmPassword?: string;
}

export const authService = {
  // 1. Register User
  register: async (payload: RegisterPayload) => {
    const response = await api.post('/auth/register', payload);
    return response.data;
  },

  // 2. Verify OTP
  verifyOtp: async (payload: VerifyOtpPayload) => {
    const response = await api.post('/auth/verify-otp', payload);
    return response.data;
  },

  // 3. Resend OTP
  resendOtp: async (payload: ResendOtpPayload) => {
    const response = await api.post('/auth/resend-otp', payload);
    return response.data;
  },

  // 4. Login User
  login: async (payload: LoginPayload) => {
    const response = await api.post('/auth/login', payload);
    return response.data;
  },

  // 5. Forgot Password (Request OTP)
  forgotPassword: async (payload: ForgotPasswordPayload) => {
    const response = await api.post('/auth/forgot-password', payload);
    return response.data;
  },

  // 6. Verify Reset OTP
  verifyResetOtp: async (payload: VerifyResetOtpPayload) => {
    const response = await api.post('/auth/verify-reset-otp', payload);
    return response.data;
  },

  // 7. Reset Password
  resetPassword: async (payload: ResetPasswordPayload) => {
    const response = await api.post('/auth/reset-password', payload);
    return response.data;
  }
};

export default authService;

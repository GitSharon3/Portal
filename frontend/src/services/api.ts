import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig, AxiosResponse } from 'axios';

declare const process: {
  env: {
    REACT_APP_API_URL?: string;
  };
};

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

export interface User {
  id: number;
  email: string;
  name: string;
  role: string;
  date_joined: string;
}

export interface Property {
  id: number;
  title: string;
  description: string;
  image_url?: string;
  created_at: string;
  is_favourite: boolean;
}

export interface Favourite {
  id: number;
  property: Property;
  created_at: string;
}

export interface AuthResponse {
  user: User;
  tokens: {
    access: string;
    refresh: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  name: string;
  role?: string;
  password: string;
  password_confirm: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error: AxiosError) => Promise.reject(error)
    );

    this.api.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config;
        
        if (error.response?.status === 401 && originalRequest) {
          const refreshToken = localStorage.getItem('refresh_token');
          
          if (refreshToken) {
            try {
              const response = await axios.post(`${API_URL}/token/refresh/`, {
                refresh: refreshToken,
              });
              
              const { access } = response.data;
              localStorage.setItem('access_token', access);
              
              originalRequest.headers.Authorization = `Bearer ${access}`;
              return this.api(originalRequest);
            } catch (refreshError) {
              this.logout();
              window.location.href = '/login';
              return Promise.reject(refreshError);
            }
          } else {
            this.logout();
            window.location.href = '/login';
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  login = async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await this.api.post<AuthResponse>('/login/', credentials);
    this.setTokens(response.data.tokens.access, response.data.tokens.refresh);
    return response.data;
  };

  register = async (data: RegisterData): Promise<AuthResponse> => {
    const response = await this.api.post<AuthResponse>('/register/', data);
    this.setTokens(response.data.tokens.access, response.data.tokens.refresh);
    return response.data;
  };

  getCurrentUser = async (): Promise<User> => {
    const response = await this.api.get<User>('/me/');
    return response.data;
  };

  getProperties = async (page: number = 1): Promise<PaginatedResponse<Property>> => {
    const response = await this.api.get<PaginatedResponse<Property>>('/properties/', {
      params: { page },
    });
    return response.data;
  };

  getFavourites = async (): Promise<Favourite[]> => {
    const response = await this.api.get<Favourite[]>('/favourites/');
    return response.data;
  };

  addFavourite = async (propertyId: number): Promise<Favourite> => {
    const response = await this.api.post<Favourite>(`/favourites/${propertyId}/`);
    return response.data;
  };

  removeFavourite = async (propertyId: number): Promise<void> => {
    await this.api.delete(`/favourites/${propertyId}/remove/`);
  };

  private setTokens(access: string, refresh: string): void {
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
  }

  logout = (): void => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
  };

  isAuthenticated = (): boolean => {
    return !!localStorage.getItem('access_token');
  };
}

export const apiService = new ApiService();
export default apiService;

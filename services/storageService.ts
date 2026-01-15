
import { UserProfile, AppData } from '../types';
import { STORAGE_KEYS } from '../constants';

export const saveUser = (user: UserProfile) => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
};

export const getUser = (): UserProfile | null => {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const clearUser = () => {
  localStorage.removeItem(STORAGE_KEYS.USER);
};

export const saveData = (data: AppData) => {
  localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(data));
};

export const getData = (): AppData => {
  const data = localStorage.getItem(STORAGE_KEYS.DATA);
  return data ? JSON.parse(data) : { records: [], homework: [], students: [], messages: [] };
};

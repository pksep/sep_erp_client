import { IUserForm } from '@/components/Users/interfaces/interfaces';
import { TUserFormErrorClass } from '@/extensions/interface/interface';
import { useUsersStore } from '@/stores/users';
import cacheedDecorator from '@/utils/cache/cached-decorator';
import { computed, ref, watch } from 'vue';

const useUsersForm = () => {
  const userStore = useUsersStore();
  const getResetForm = (): IUserForm => {
    return {
      adress: '',
      adressProps: '',
      birthday: '',
      dateUnWork: '',
      dateWork: '',
      email: '',
      haracteristic: '',
      initial: '',
      last_online: '',
      login: '',
      phone: '',
      primetch: '',
      remote_work: false,
      rolesId: 16,
      tabel: '',
      image: null,
      telegramLink: '',
      additionalInformation: [],
      newPassword: null
    };
  };

  const user = ref<IUserForm>(getResetForm());
  const userErrors = ref<Partial<Record<keyof IUserForm, string>>>({});

  const errorClass = computed<TUserFormErrorClass>(() => {
    const result: TUserFormErrorClass = {};

    for (const [key, value] of Object.entries(userErrors.value)) {
      result[key] = [{ error: Boolean(value) }];
    }

    return result;
  });

  for (const key of Object.keys(user.value)) {
    watch(
      () => user.value[key],
      () => (userErrors.value[key] = undefined)
    );
  }

  const hashedGetUnicUserTabel = cacheedDecorator(userStore.getUnicUserTabel);

  const checkName = (): boolean => {
    if (user.value.initial.length <= 2) {
      userErrors.value.initial = 'Имя не должно быть меньше 2 символов';
      return false;
    }

    return true;
  };

  const checkEmail = (): boolean => {
    if (user.value.email.length === undefined) return false;

    return true;
  };

  const checkTabel = async (isCreate: boolean = false): Promise<boolean> => {
    if (user.value.tabel.length !== 3) {
      userErrors.value.tabel = 'Табель должен состоять из 3 символов';
      return false;
    }

    if (isCreate) {
      const isExist = await hashedGetUnicUserTabel({
        tabel: user.value.tabel
      });

      if (isExist !== 0) {
        userErrors.value.tabel = 'Табель уже существует';
        return false;
      }
    }

    return true;
  };

  const checkDateWork = (): boolean => {
    if (user.value.dateWork === undefined) return false;
    return true;
  };

  const checkBirthday = (): boolean => {
    if (user.value.birthday === undefined) return false;
    return true;
  };

  const checkLogin = (): boolean => {
    if (!user.value.login) {
      userErrors.value.login = 'Логин не должен быть пустым';
      return false;
    }
    return true;
  };

  const checkRoles = (): boolean => {
    if (user.value.rolesId === undefined) return false;
    return true;
  };

  const checkAdress = (): boolean => {
    if (user.value.adress === undefined) return false;
    return true;
  };

  const checkAdressProps = (): boolean => {
    if (user.value.adressProps === undefined) return false;
    return true;
  };

  const checkPhone = (): boolean => {
    if (user.value.phone === undefined) return false;
    return true;
  };

  const checkHaracteristics = (): boolean => {
    if (user.value.haracteristic === undefined) {
      userErrors.value.haracteristic = 'Характеристика не должно быть пустым';
      return false;
    }
    return true;
  };

  const checkPrimetch = (): boolean => {
    if (user.value.primetch === undefined) {
      userErrors.value.primetch = 'Примечание не должно быть пустым';
      return false;
    }
    return true;
  };

  const checkRemote = (): boolean => {
    if (user.value.remote_work === undefined) return false;
    return true;
  };

  const checkPassword = (isCreate: boolean = false): boolean => {
    if (!user.value.newPassword && isCreate) {
      userErrors.value.newPassword = 'Пароль не должен быть пустым';
      return false;
    }

    if (
      user.value.newPassword !== null &&
      user.value.newPassword !== '' &&
      user.value.newPassword.length < 3
    ) {
      userErrors.value.newPassword =
        'Пароль как минимум должен состоять и 6 символов';
      return false;
    }
    return true;
  };

  const getIsCorrectForm = async (
    isCreate: boolean = false
  ): Promise<boolean> => {
    let isCorrect = true;

    const functions: (() => boolean | Promise<boolean>)[] = [
      checkName,
      checkAdress,
      checkAdressProps,
      checkBirthday,
      checkDateWork,
      checkEmail,
      checkHaracteristics,
      checkLogin,
      checkPhone,
      checkPrimetch,
      checkRemote,
      checkRoles,
      checkTabel.bind(null, isCreate),
      checkPassword.bind(null, isCreate)
    ];

    for await (const func of functions) {
      if (isCorrect) {
        isCorrect = await func();
      } else {
        await func();
      }
    }

    return isCorrect;
  };

  const resetErrors = () => {
    for (const key of Object.keys(userErrors.value)) {
      userErrors.value[key] = undefined;
    }
  };

  return {
    getResetForm,
    user,
    userErrors,
    errorClass,
    getIsCorrectForm,
    resetErrors
  };
};

export default useUsersForm;

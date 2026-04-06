import useAxios from 'hooks/useAxios';
import useUserData from '../store/userStore';

const useUsersService = () => {
  const { get } = useAxios();
  const { setUsers ,users } = useUserData((state) => state);


  const getUsers = async () => {
  
    const users = await get('/users');
     setUsers(users)
    return users;
  };

  return { getUsers };
};

export default useUsersService;

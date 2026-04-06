import useAxios from 'hooks/useAxios';

const useUsersService = () => {
  const { get } = useAxios();

  const getUsers = async () => {
    const users = await get('/users');
        console.log(users)
    return users;
  };

  return { getUsers };
};

export default useUsersService;

import React, { useMemo, useState } from 'react';
import {
  Avatar,
  Box,
  Flex,
  Grid,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Stack,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { SearchIcon } from '@chakra-ui/icons';
import useUserStore from 'store/userStore';

const formatDateTime = (value) => {
  if (!value) {
    return '-';
  }

  return new Date(value).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const Pill = ({ children, bg, color }) => (
  <Box
    as='span'
    px='10px'
    py='5px'
    borderRadius='999px'
    bg={bg}
    color={color}
    fontSize='11px'
    fontWeight='700'
    textTransform='capitalize'>
    {children}
  </Box>
);

const LabelValue = ({ label, value, mono }) => (
  <Box>
    <Text fontSize='10px' fontWeight='800' letterSpacing='0.08em' textTransform='uppercase' color='gray.400' mb='4px'>
      {label}
    </Text>
    <Text fontSize='13px' color='gray.600' fontFamily={mono ? 'mono' : 'inherit'} wordBreak='break-word'>
      {value || '-'}
    </Text>
  </Box>
);

const Users = () => {
  const users = useUserStore((state) => state.users) || [];
  const [query, setQuery] = useState('');

  const pageBg = useColorModeValue('linear-gradient(180deg, #f5fbff 0%, #eef6fb 100%)', 'navy.900');
  const cardBg = useColorModeValue('white', 'navy.800');
  const borderColor = useColorModeValue('gray.100', 'whiteAlpha.100');
  const titleColor = useColorModeValue('secondaryGray.900', 'white');
  const subtleColor = useColorModeValue('secondaryGray.600', 'secondaryGray.400');

  const filteredUsers = useMemo(() => {
    const keyword = query.trim().toLowerCase();

    if (!keyword) {
      return users;
    }

    return users.filter((user) =>
      [user.name, user.email, user.mobile, user.roomCode, user.role, user.provider]
        .filter(Boolean)
        .some((field) => String(field).toLowerCase().includes(keyword))
    );
  }, [query, users]);

  const stats = useMemo(
    () => [
      { label: 'Total Users', value: users.length },
      { label: 'Showing', value: filteredUsers.length },
      { label: 'Approved', value: users.filter((user) => user.isApproved).length },
      { label: 'Admins', value: users.filter((user) => user.role === 'admin').length },
    ],
    [filteredUsers.length, users]
  );

  return (
    <Box minH='100vh' px={{ base: '16px', md: '24px', xl: '32px' }} py='28px' bgImage={pageBg}>
      <Flex justify='space-between' align={{ base: 'start', md: 'end' }} gap='16px' wrap='wrap' mb='20px'>
        <Box>
          <Text color={titleColor} fontSize='30px' fontWeight='800'>
            Users Directory
          </Text>
          <Text color={subtleColor} fontSize='14px' mt='4px'>
            Search and review users in a cleaner card grid.
          </Text>
        </Box>
        <Text color={subtleColor} fontSize='13px' fontWeight='600'>
          {new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </Text>
      </Flex>

      <SimpleGrid columns={{ base: 2, md: 4 }} gap='16px' mb='20px'>
        {stats.map((item) => (
          <Box key={item.label} bg={cardBg} border='1px solid' borderColor={borderColor} borderRadius='18px' p='18px' boxShadow='0 8px 24px rgba(15, 23, 42, 0.05)'>
            <Text fontSize='10px' fontWeight='800' letterSpacing='0.08em' textTransform='uppercase' color='gray.400' mb='8px'>
              {item.label}
            </Text>
            <Text fontSize='28px' fontWeight='800' color={titleColor}>
              {item.value}
            </Text>
          </Box>
        ))}
      </SimpleGrid>

      <Box bg={cardBg} border='1px solid' borderColor={borderColor} borderRadius='20px' p='18px' mb='20px' boxShadow='0 8px 24px rgba(15, 23, 42, 0.05)'>
        <Flex justify='space-between' align={{ base: 'start', md: 'center' }} gap='12px' wrap='wrap'>
          <Box>
            <Text fontSize='18px' fontWeight='800' color={titleColor}>
              User Grid
            </Text>
            <Text fontSize='13px' color={subtleColor} mt='4px'>
              Filter by name, email, mobile, room, role or provider.
            </Text>
          </Box>
          <InputGroup maxW='320px'>
            <InputLeftElement pointerEvents='none'>
              <SearchIcon color='gray.400' />
            </InputLeftElement>
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder='Search users'
              bg={useColorModeValue('gray.50', 'whiteAlpha.50')}
              border='1px solid'
              borderColor={borderColor}
              borderRadius='14px'
            />
          </InputGroup>
        </Flex>
      </Box>

      {filteredUsers.length === 0 ? (
        <Box bg={cardBg} border='1px dashed' borderColor={borderColor} borderRadius='20px' p='40px' textAlign='center'>
          <Text color={subtleColor} fontSize='14px'>
            No users matched your search.
          </Text>
        </Box>
      ) : (
        <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', '2xl': 'repeat(3, 1fr)' }} gap='20px'>
          {filteredUsers.map((user) => {
            const roleBg = user.role === 'admin' ? 'purple.50' : 'teal.50';
            const roleColor = user.role === 'admin' ? 'purple.600' : 'teal.600';
            const approvalBg = user.isApproved ? 'green.50' : 'red.50';
            const approvalColor = user.isApproved ? 'green.600' : 'red.600';

            return (
              <Box
                key={user._id}
                bg={cardBg}
                border='1px solid'
                borderColor={borderColor}
                borderRadius='22px'
                p='20px'
                boxShadow='0 10px 30px rgba(15, 23, 42, 0.06)'>
                <Flex justify='space-between' align='start' gap='14px' mb='18px'>
                  <Flex gap='14px' align='center'>
                    <Avatar
                      size='md'
                      name={user.name}
                      src={user.profileImage?.publicUrl}
                      bg='blue.100'
                      color='blue.700'
                      borderRadius='16px'
                    />
                    <Box>
                      <Text color={titleColor} fontSize='16px' fontWeight='800' lineHeight='1.2'>
                        {user.name || '-'}
                      </Text>
                      <Text color={subtleColor} fontSize='13px' mt='4px'>
                        {user.email || '-'}
                      </Text>
                      <Text color='gray.400' fontSize='12px' mt='2px'>
                        {user.mobile || '-'}
                      </Text>
                    </Box>
                  </Flex>
                  <Stack spacing='8px' align='end'>
                    <Pill bg={roleBg} color={roleColor}>{user.role || '-'}</Pill>
                    <Pill bg={approvalBg} color={approvalColor}>{user.isApproved ? 'Approved' : 'Pending'}</Pill>
                  </Stack>
                </Flex>

                <SimpleGrid columns={2} spacing='16px' mb='18px'>
                  <LabelValue label='Room' value={user.roomCode} />
                  <LabelValue label='Provider' value={user.provider} />
                  <LabelValue label='Created' value={formatDateTime(user.createdAt)} />
                  <LabelValue label='Updated' value={formatDateTime(user.updatedAt)} />
                </SimpleGrid>

                <Box borderTop='1px solid' borderColor={borderColor} pt='16px'>
                  <Stack spacing='14px'>
                    <LabelValue label='Google ID' value={user.googleId} mono />
                    <LabelValue label='FCM Token' value={user.fcmToken} mono />
                    <LabelValue label='User ID' value={user._id} mono />
                  </Stack>
                </Box>
              </Box>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default Users;

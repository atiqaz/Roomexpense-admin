import { Box, Button, Flex, Stack, Icon, Text } from "@chakra-ui/react";
import Brand from "components/sidebar/components/Brand";
import Links from "components/sidebar/components/Links";
import React from "react";
import { IoLogOut } from "react-icons/io5";
import useAuthStore from "store/authStore";

function SidebarContent(props) {
  const { routes } = props;
  const {logout}=useAuthStore()

  return (
    <Flex
      direction="column"
      h="100vh"
      pt="20px"
      px="12px"
      borderRadius="20px"
      bg="white"
      boxShadow="sm"
      justifyContent="space-between"
    >
      {/* Top Section */}
      <Box>
        <Brand />
        <Stack direction="column" mt="10px" spacing="4">
          <Box pl="10px" pr="6px">
            <Links routes={routes} />
          </Box>
        </Stack>
      </Box>

      {/* Bottom Section */}
      <Box mb="20px" textAlign="center">
        <Button
          colorScheme="red"
          variant="outline"
          w="100%"
          borderRadius="12px"
          py="22px"
          _hover={{ bg: "red.50" }}
          leftIcon={<Icon as={IoLogOut} boxSize={5} />}

          onClick={logout}
        >
          <Text fontWeight="medium">Logout</Text>
        </Button>
      </Box>
    </Flex>
  );
}

export default SidebarContent;
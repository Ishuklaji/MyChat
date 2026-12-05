import {
    Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody,
    ModalFooter, ModalCloseButton, Button, Box, Text, SimpleGrid,
    Flex, Input, useToast, useColorMode,
} from "@chakra-ui/react";
import { useRef } from "react";
import { ChatState } from "../../Context/ChatProvider";
import {
    ACCENTS, WALLPAPERS, DEFAULT_SETTINGS,
    getAccent, getWallpaperStyle, imageFileToDataUrl,
} from "../../config/chatTheme";

const ChatSettingsModal = ({ isOpen, onClose }) => {
    const { chatSettings, updateChatSettings } = ChatState();
    const { colorMode } = useColorMode();
    const toast = useToast();
    const fileInput = useRef();

    const warnNotSaved = () =>
        toast({
            title: "Applied, but could not be saved",
            description: "Browser storage is full or blocked, so this will reset when you reload.",
            status: "warning",
            duration: 5000,
            isClosable: true,
            position: "bottom",
        });

    const change = (changes) => {
        if (!updateChatSettings(changes)) warnNotSaved();
    };

    const handleUpload = async (event) => {
        const file = event.target.files[0];
        event.target.value = "";
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast({
                title: "Please choose an image file",
                status: "warning",
                duration: 4000,
                isClosable: true,
                position: "bottom",
            });
            return;
        }

        try {
            const dataUrl = await imageFileToDataUrl(file);
            change({ wallpaper: "custom", customWallpaper: dataUrl });
        } catch (error) {
            toast({
                title: "Could not use that image",
                description: error.message,
                status: "error",
                duration: 4000,
                isClosable: true,
                position: "bottom",
            });
        }
    };

    const tiles = [...WALLPAPERS];
    if (chatSettings.customWallpaper) {
        tiles.push({ id: "custom", name: "Your image" });
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} isCentered size="lg" scrollBehavior="inside">
            <ModalOverlay />
            <ModalContent>
                <ModalHeader fontFamily="Work sans">Chat appearance</ModalHeader>
                <ModalCloseButton />
                <ModalBody>
                    <Text fontWeight="600" mb={2}>Theme colour</Text>
                    <Flex gap={3} flexWrap="wrap" mb={5}>
                        {ACCENTS.map((accent) => {
                            const selected = chatSettings.accent === accent.id;
                            return (
                                <Box
                                    key={accent.id}
                                    as="button"
                                    type="button"
                                    aria-label={`${accent.name} theme`}
                                    aria-pressed={selected}
                                    title={accent.name}
                                    onClick={() => change({ accent: accent.id })}
                                    w="36px"
                                    h="36px"
                                    borderRadius="full"
                                    bgGradient={`linear(to-br, ${accent.scheme}.400, ${accent.alt}.500)`}
                                    border="3px solid"
                                    borderColor={selected ? "gray.700" : "transparent"}
                                    boxShadow={selected ? "0 0 0 2px white inset" : "none"}
                                    transition="transform 0.15s ease"
                                    _hover={{ transform: "scale(1.12)" }}
                                />
                            );
                        })}
                    </Flex>

                    <Text fontWeight="600" mb={2}>Chat wallpaper</Text>
                    <SimpleGrid columns={{ base: 2, sm: 3 }} spacing={3} mb={4}>
                        {tiles.map((wallpaper) => {
                            const selected = chatSettings.wallpaper === wallpaper.id;
                            const style = getWallpaperStyle(
                                { ...chatSettings, wallpaper: wallpaper.id },
                                colorMode
                            );
                            return (
                                <Box
                                    key={wallpaper.id}
                                    as="button"
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => change({ wallpaper: wallpaper.id })}
                                    textAlign="left"
                                >
                                    <Box
                                        h="72px"
                                        borderRadius="lg"
                                        border="3px solid"
                                        borderColor={selected ? `${getAccent(chatSettings.accent).scheme}.400` : "transparent"}
                                        bg={colorMode === "dark" ? "gray.700" : "gray.100"}
                                        style={style || undefined}
                                        boxShadow="sm"
                                    />
                                    <Text fontSize="sm" mt={1} fontWeight={selected ? "700" : "400"}>
                                        {wallpaper.name}
                                    </Text>
                                </Box>
                            );
                        })}
                    </SimpleGrid>

                    <Input
                        ref={fileInput}
                        type="file"
                        accept="image/*"
                        display="none"
                        onChange={handleUpload}
                    />
                    <Button size="sm" onClick={() => fileInput.current.click()}>
                        Upload your own image
                    </Button>
                </ModalBody>
                <ModalFooter>
                    <Button
                        variant="ghost"
                        mr={2}
                        onClick={() => change({ ...DEFAULT_SETTINGS })}
                    >
                        Reset
                    </Button>
                    <Button colorScheme={getAccent(chatSettings.accent).scheme} onClick={onClose}>
                        Done
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    );
};

export default ChatSettingsModal;

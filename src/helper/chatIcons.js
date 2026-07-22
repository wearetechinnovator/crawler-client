// Chat Icons
import { CiChat1 } from "react-icons/ci";
import { IoChatboxEllipsesOutline } from "react-icons/io5";
import { VscRobot } from "react-icons/vsc";
import { BsChatDots, BsChatText } from "react-icons/bs";
import { RiChatVoiceAiLine, RiSendPlaneLine } from "react-icons/ri";
import { GrChat } from "react-icons/gr";


// Send Icons;
import { BsSend } from "react-icons/bs";
import { BsSendFill } from "react-icons/bs";
import { BiMailSend } from "react-icons/bi";
import { BsSendCheck } from "react-icons/bs";
import { RiCheckDoubleLine } from "react-icons/ri";
import { MdSubdirectoryArrowLeft } from "react-icons/md";



const chatIcons = [
    {
        icon: CiChat1,
        value: "icon-1",
    },
    {
        icon: IoChatboxEllipsesOutline,
        value: "icon-2",
    },
    {
        icon: VscRobot,
        value: "icon-3",
    },
    {
        icon: BsChatDots,
        value: "icon-4",
    },
    {
        icon: BsChatText,
        value: "icon-5",
    },
    {
        icon: RiChatVoiceAiLine,
        value: "icon-6",
    },
    {
        icon: GrChat,
        value: "icon-7",
    },
];

const sendIcons = [
    {
        icon: BsSend,
        value: "send",
    },
    {
        icon: BsSendFill,
        value: "send-fill",
    },
    {
        icon: BiMailSend,
        value: "mail-send",
    },
    {
        icon: BsSendCheck,
        value: "send-check",
    },
    {
        icon: RiCheckDoubleLine,
        value: "double-check",
    },
    {
        icon: MdSubdirectoryArrowLeft,
        value: "arrow-left",
    },
]


export {
    chatIcons, sendIcons
};
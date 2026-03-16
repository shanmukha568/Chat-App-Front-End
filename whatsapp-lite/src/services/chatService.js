import userService    from "./userService";
import messageService from "./messageService";

const chatService = {
  getAllUsers:              (opts)        => userService.getAllUsers(opts),
  getUserById:             (id)          => userService.getUserById(id),
  getUserStatus:           (id)          => userService.getUserStatus(id),
  getConversations:        ()            => userService.getConversations(),
  getOrCreateConversation: (recipientId) => messageService.getOrCreateConversation(recipientId),
  getMessages:             (cId, opts)   => messageService.getMessages(cId, opts),
  sendMessage:             (cId, p)      => messageService.sendMessage({ conversationId: cId, ...p }),
  markAsRead:              (cId)         => messageService.markConversationRead(cId),
  updateMessageStatus:     (mId, status) => messageService.updateMessageStatus(mId, status),
};

export default chatService;

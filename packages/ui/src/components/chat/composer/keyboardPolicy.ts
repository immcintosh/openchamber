export interface EnterKeyPolicyInput {
    isMobile: boolean;
    isDesktopExpanded: boolean;
    enterToSend: boolean;
    enterToSendConfigured: boolean;
    shiftKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    altKey: boolean;
    returnKeySends?: boolean;
}

export const shouldSubmitEnter = (input: EnterKeyPolicyInput): boolean => {
    const isCtrlEnter = input.ctrlKey || input.metaKey;
    if (input.isMobile) return isCtrlEnter || (input.returnKeySends === true && !input.shiftKey && !input.altKey);
    if (input.isDesktopExpanded) return isCtrlEnter;

    if (!input.enterToSendConfigured) {
        return !input.shiftKey && (!input.altKey || isCtrlEnter);
    }
    const sendsWithEnter = input.enterToSend && !input.shiftKey && !input.altKey;

    return isCtrlEnter || sendsWithEnter;
};

/**
 * Whether a submitting Enter is the "send now" override that skips the
 * follow-up behavior. Ctrl/Cmd+Enter is that override only where plain Enter
 * sends; where Ctrl/Cmd+Enter is the send key itself it is an ordinary send.
 */
export const isSendNowEnter = (input: EnterKeyPolicyInput): boolean => {
    if (!input.ctrlKey && !input.metaKey) return false;
    const ctrlIsSendKey = input.isMobile
        || input.isDesktopExpanded
        || (input.enterToSendConfigured && !input.enterToSend);
    return !ctrlIsSendKey;
};

export interface EnterModifierState {
    shiftKey: boolean;
    ctrlKey: boolean;
    metaKey: boolean;
    altKey?: boolean;
}

export const shouldPreserveDeferredEnterShift = (input: {
    isMobile: boolean;
    hasHardwareKeyboard: boolean;
}): boolean => !input.isMobile || input.hasHardwareKeyboard;

export const restoreDeferredEnterModifiers = (
    event: EnterModifierState,
    modifiers: EnterModifierState,
    preserveShift = true,
): void => {
    if (preserveShift && modifiers.shiftKey) {
        Object.defineProperty(event, 'shiftKey', { value: true });
    }
    if (modifiers.ctrlKey) Object.defineProperty(event, 'ctrlKey', { value: true });
    if (modifiers.metaKey) Object.defineProperty(event, 'metaKey', { value: true });
    if (modifiers.altKey) Object.defineProperty(event, 'altKey', { value: true });
};

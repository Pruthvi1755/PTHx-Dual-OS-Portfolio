import { create } from 'zustand'

interface SystemActionsState {
  requestSwitchToWin95: () => void
  requestRestart: () => void
  requestLogOut: () => void
  requestShutdown: () => void
  setHandlers: (handlers: Partial<Omit<SystemActionsState, 'setHandlers'>>) => void
}

const noop = () => {}

export const useSystemActionsStore = create<SystemActionsState>(set => ({
  requestSwitchToWin95: noop,
  requestRestart: noop,
  requestLogOut: noop,
  requestShutdown: noop,
  setHandlers: handlers => set(state => ({ ...state, ...handlers })),
}))

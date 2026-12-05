export type HotReloadAction =
  MessageAction | ReloadPageAction | SetClientPathnameAction;

interface Action {
  type: string;
}

interface MessageAction extends Action {
  payload: string;
  type: 'message';
}

interface ReloadPageAction extends Action {
  payload: {
    pathname: string;
  };
  type: 'reloadPage';
}

interface SetClientPathnameAction extends Action {
  payload: {
    pathname: string;
  };
  type: 'setClientPathname';
}

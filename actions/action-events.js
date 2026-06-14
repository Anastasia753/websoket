const ActionType = {
    INSERT: 'insert',
    UPDATE: 'update',
    FOCUS: 'focus',
    UNFOCUS: 'unfocus',
};

const DataForm = (data) => {
    const result = {
        id: data.id,
        board_id: data.board_id,
        user_id: data.user_id,
        client: data.client,
        type: data.type,
        x: data.x,
        y: data.y,
        width: data.width,
        height: data.height,
        rotation: typeof data.rotation === 'number' ? data.rotation : 0,
    };

    if (data.image_url !== undefined) result.image_url = data.image_url;
    if (data.text !== undefined) result.text = data.text;
    if (data.path !== undefined) result.path = data.path;
    if (data.color !== undefined) result.color = data.color;
    if (data.stroke_width !== undefined) result.stroke_width = data.stroke_width;

    return result;
};

const INSERT = (payload) => ({
    type: ActionType.INSERT,
    payload: DataForm(payload.object || payload)
});

const UPDATE = (payload) => ({
    type: ActionType.UPDATE,
    payload: DataForm(payload.object || payload)
});

const FOCUS = (payload) => ({
    type: ActionType.FOCUS,
    payload: {
        objectId: payload.objectId,
        username: payload.username
    }
});

const UNFOCUS = (payload) => ({
    type: ActionType.UNFOCUS,
    payload: {
        objectId: payload.objectId
    }
});

module.exports = {
    ActionType,
    INSERT,
    UPDATE,
    FOCUS,
    UNFOCUS,
    DataForm
};
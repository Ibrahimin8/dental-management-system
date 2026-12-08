export function getApiErrorMessage(error, fallback = "Something went wrong.") {
    if (typeof error !== "object" ||
        error === null) {
        return fallback;
    }
    const errorObject = error;
    const data = errorObject.data;
    if (typeof data === "string") {
        return data;
    }
    if (typeof data === "object" &&
        data !== null) {
        const dataObject = data;
        if (Array.isArray(dataObject.message)) {
            return dataObject.message.join(", ");
        }
        if (typeof dataObject.message ===
            "string") {
            return dataObject.message;
        }
        if (typeof dataObject.error ===
            "string") {
            return dataObject.error;
        }
    }
    if (typeof errorObject.error ===
        "string") {
        return errorObject.error;
    }
    return fallback;
}

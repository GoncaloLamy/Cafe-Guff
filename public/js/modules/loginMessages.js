export function getLoginErrorMessage(status) {
    if (status === 423) {
        return 'For mange forsøg. Vent et par minutter og prøv igen.';
    }

    return 'Pinkoden er forkert eller ugyldig.';
}

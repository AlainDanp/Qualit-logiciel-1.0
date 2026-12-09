/**
 * Identifiants du compte de test, lus dans l'environnement :
 * .env en local, secrets GitHub en CI. Jamais ecrits dans le code.
 */
function variableRequise(nom: string): string {
    const valeur = process.env[nom];
    if (!valeur) {
        throw new Error(
            `Variable ${nom} absente : renseignez-la dans .env (local) ` +
            `ou dans les secrets GitHub Actions (CI).`,
        );
    }
    return valeur;
}

export const identifiants = {
    get utilisateur(): string { return variableRequise('USER_NAME'); },
    get motDePasse(): string { return variableRequise('USER_PASSWORD'); },
};

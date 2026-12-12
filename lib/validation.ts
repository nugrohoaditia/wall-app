export function validPost(name: string, body: string): boolean {
    return (
        name.trim().length > 0 &&
        [...name.trim()].length <= 50 &&
        body.trim().length > 0 &&
        [...body.trim()].length <= 280
    );
}

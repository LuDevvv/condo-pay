export type Transition<S extends string, E extends string, C = any> = {
    from: S[];
    to: S;
    event: E;
    guards?: Array<(context: C) => boolean | Promise<boolean>>;
};

export class WorkflowEngine<S extends string, E extends string, C = any> {
    private transitions: Transition<S, E, C>[];

    constructor(transitions: Transition<S, E, C>[]) {
        this.transitions = transitions;
    }

    async validate(from: S, to: S, context: C): Promise<boolean> {
        // Find transition logic
        const rule = this.transitions.find(t => t.from.includes(from) && t.to === to);
        if (!rule) return false;

        if (rule.guards) {
            for (const guard of rule.guards) {
                if (!(await guard(context))) return false;
            }
        }
        return true;
    }

    async assertTransition(from: S, to: S, context: C): Promise<void> {
        const isValid = await this.validate(from, to, context);
        if (!isValid) {
            throw new Error(`Invalid transition from ${from} to ${to}`);
        }
    }

    can(from: S, event: E): boolean {
        return this.transitions.some(t => t.from.includes(from) && t.event === event);
    }
}

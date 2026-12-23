import ts from 'typescript';

import { getBreakingChangesUrl } from '../../../shares/docs';
import { reportPositions } from '../../../shares/reuse';
import { forEachScript, getPosition, SCRIPT_FILE_EXTENSIONS } from '../../../shares/script';
import { AbstractTask } from '../../abstract-task';

type Options = {
	/** Finds the code in a file that contains the keyword. */
	find: (source: ts.SourceFile) => ts.Node[];
	keyword: string;
	message: string;
	removedInMajor: number;
	title: string;
};

/** Reports code the target version does not support and whose replacement depends on the application. */
export class ReportCodeTask extends AbstractTask {
	private constructor(
		identifier: string,
		private readonly options: Options,
	) {
		super(identifier, options.title, SCRIPT_FILE_EXTENSIONS, `<${options.removedInMajor}`, [], { appliesSinceMajor: options.removedInMajor });
	}

	public static getInstance(identifier: string, options: Options): ReportCodeTask {
		if (!this.instances.has(identifier)) {
			this.instances.set(identifier, new ReportCodeTask(identifier, options));
		}
		return this.instances.get(identifier) as ReportCodeTask;
	}

	public run(): void {}

	public report(baseDir: string): void {
		const { find, keyword, message, removedInMajor } = this.options;
		const positions: string[] = [];
		forEachScript(baseDir, keyword, (source) => positions.push(...find(source).map(getPosition)));
		reportPositions(message, positions, getBreakingChangesUrl(removedInMajor));
	}
}

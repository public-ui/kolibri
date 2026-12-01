import { KolTreeTag } from '../../../internals/src/core/component-names';
import { executeSnapshotTests } from '../../utils/testing';
import { KolTree } from './component';

executeSnapshotTests(KolTreeTag, [KolTree], [{ _label: 'Label' }]);

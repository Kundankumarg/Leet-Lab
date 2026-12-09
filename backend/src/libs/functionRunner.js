
export const buildFunctionCode = ({
    sourceCode,
    language,
    functionName,
}) => {
    if (!functionName) {
        throw new Error("Function name is required");
    }

    if (language === "python") {
        return `${sourceCode}

import json
import sys

_test_args = json.loads(sys.stdin.read())
_solution = Solution()
_result = getattr(_solution, "${functionName}")(*_test_args)
print(json.dumps(_result))
`;
    }

    if (language === "javascript") {
        return `${sourceCode}

const _testArgs = JSON.parse(require("fs").readFileSync(0, "utf8"));
const _result = ${functionName}(..._testArgs);
console.log(JSON.stringify(_result));
`;
    }

    throw new Error("Function mode supports Python and JavaScript only");
};

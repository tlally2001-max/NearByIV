# NearByIV AWS database pilot

Read-only migration diagnostic, not the full website. Deploy only this directory to a new AWS Amplify Gen 3 app with its own backend. Do not deploy this branch to Vercel or merge it to main. Use the separately retained private seed file via the AWS admin CLI; never commit the seed or AWS credentials. Build: node build.mjs; output: dist. Run node test-api.mjs for the mocked API contract test.
